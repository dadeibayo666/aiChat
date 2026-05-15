import {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  Menu,
  protocol,
  net,
} from "electron";
import "dotenv/config";
// import { OpenAI } from "openai/client.js";
import path from "node:path";
import fs from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import type {
  createChatProps,
  ChatResponseData,
  AppSettings,
  ProviderCredentialsEntry,
} from "./type";
import { DEFAULT_APP_SETTINGS, normalizeAppSettings } from "./tools";
import { lookup } from "mime-types";
import {
  createProvider,
  validateChatProviderCredentials,
} from "./providers/createProvider";
import {
  mergeProviderCredentials,
  readProviderCredentialsFile,
} from "./main/providerCredentialsFile";
import { setupApplicationMenu } from "./main/appMenu";

// 注册自定义协议为受信任来源，避免 file:// 被限制，同时允许在渲染进程中安全加载本地资源。
protocol.registerSchemesAsPrivileged([
  {
    scheme: "safe-file",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

// ESM: emulate __filename and __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (handleSquirrelStartup()) {
  app.quit();
}

const APP_SETTINGS_FILE = "app-settings.json";
let appLocale: AppSettings["locale"] = DEFAULT_APP_SETTINGS.locale;

// 内置 Squirrel Windows 安装/卸载事件处理逻辑。
function runSquirrelCommand(args: string[], done: () => void) {
  const updateExe = path.resolve(path.dirname(process.execPath), "..", "Update.exe");
  spawn(updateExe, args, { detached: true }).on("close", done);
}

function handleSquirrelStartup() {
  if (process.platform !== "win32") {
    return false;
  }

  const cmd = process.argv[1];
  const target = path.basename(process.execPath);

  if (cmd === "--squirrel-install" || cmd === "--squirrel-updated") {
    runSquirrelCommand([`--createShortcut=${target}`], app.quit);
    return true;
  }

  if (cmd === "--squirrel-uninstall") {
    runSquirrelCommand([`--removeShortcut=${target}`], app.quit);
    return true;
  }

  if (cmd === "--squirrel-obsolete") {
    return true;
  }

  return false;
}

/** 主进程：获取应用设置路径 */
function getAppSettingsPath() {
  return path.join(app.getPath("userData"), APP_SETTINGS_FILE);
}

/** 主进程：读取应用设置 */
ipcMain.handle("read-app-settings", async () => {
  const fp = getAppSettingsPath();
  try {
    const raw = await fs.readFile(fp, "utf-8");
    const settings = normalizeAppSettings(JSON.parse(raw));
    appLocale = settings.locale;
    return settings;
  } catch {
    appLocale = DEFAULT_APP_SETTINGS.locale;
    return { ...DEFAULT_APP_SETTINGS };
  }
});

/** 主进程：保存应用设置 */
ipcMain.handle(
  "save-app-settings",
  async (_event, partial: Partial<AppSettings>) => {
    const fp = getAppSettingsPath();
    let current = { ...DEFAULT_APP_SETTINGS };
    try {
      const raw = await fs.readFile(fp, "utf-8");
      current = normalizeAppSettings(JSON.parse(raw));
    } catch {
      /* 首次启动或文件损坏时使用默认 */
    }
    // 合并应用设置
    const merged = normalizeAppSettings({
      ...current,
      ...(partial && typeof partial === "object" ? partial : {}),
    });
    appLocale = merged.locale;
    // 写入应用设置文件
    await fs.writeFile(fp, JSON.stringify(merged, null, 2), "utf-8");
    // 设置变更后刷新应用菜单（含中英文菜单文案）
    const targetWindow = BrowserWindow.fromWebContents(_event.sender);
    const menuWindow =
      targetWindow && !targetWindow.isDestroyed()
        ? targetWindow
        : BrowserWindow.getAllWindows()[0];
    if (menuWindow && !menuWindow.isDestroyed()) {
      setupApplicationMenu(menuWindow, merged.locale);
    }
    return merged;
  },
);

/** 主进程：读取凭证文件 */
ipcMain.handle("read-provider-credentials", async () => {
  return readProviderCredentialsFile();
});

/** 主进程：保存凭证文件 */
ipcMain.handle(
  "save-provider-credentials",
  async (
    _event,
    partial: Record<string, ProviderCredentialsEntry>,
  ) => {
    const next = await mergeProviderCredentials(
      partial && typeof partial === "object" ? partial : {},
    );
    return next;
  },
);

// 打开系统文件选择对话框（主进程原生能力，避免渲染进程被阻塞）
ipcMain.handle("open-file-dialog", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openFile"],
    filters: [
      {
        name: "Images",
        extensions: ["png", "jpg", "jpeg", "gif", "webp", "bmp"],
      },
      {
        name: "Documents",
        extensions: ["doc", "docx", "xml"],
      },
      { name: "All Files", extensions: ["*"] },
    ],
  });

  if (result.canceled) {
    return [];
  }

  return result.filePaths;
});

// 将用户选择的文件复制到 app 的 userData/uploads 目录，方便持久化存储
ipcMain.handle("save-file-to-user-data", async (_event, sourcePath: string) => {
  // 创建 uploads 目录，如果不存在的话
  const uploadsDir = path.join(app.getPath("userData"), "uploads");
  // recursive: true 选项可以确保如果父目录不存在也会被创建
  await fs.mkdir(uploadsDir, { recursive: true });

  // 生成一个唯一的文件名，避免冲突
  const ext = path.extname(sourcePath);
  // path.basename 可以获取不带扩展名的文件名，比如 "image"（如果文件名是 "image.png"）
  const baseName = path.basename(sourcePath, ext);
  // 这里使用时间戳来确保文件名的唯一性，避免覆盖同名文件
  const uniqueName = `${baseName}-${Date.now()}${ext}`;
  // 目标路径为 uploads 目录下的唯一文件名
  const targetPath = path.join(uploadsDir, uniqueName);

  // 复制上传的文件到我们的目标路径（源路径 -> 目标路径）
  await fs.copyFile(sourcePath, targetPath);
  return targetPath;
});

// 读取本地图片并转换为 data URL，用于渲染进程预览（避免 file:// 资源被拦截）
ipcMain.handle("read-image-data-url", async (_event, filePath: string) => {
  const ext = path.extname(filePath).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".bmp": "image/bmp",
  };
  const mimeType = mimeMap[ext] || "application/octet-stream";
  const buffer = await fs.readFile(filePath);
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
});

// 会话列表右键菜单（仅主进程弹菜单；删除动作回传渲染进程处理）
ipcMain.on("show-conversation-context-menu", (event, conversationId: number) => {
  const targetWindow = BrowserWindow.fromWebContents(event.sender);
  if (!targetWindow) {
    return;
  }
  const deleteLabel =
    appLocale === "en" ? "Delete Conversation" : "删除对话";
  const menu = Menu.buildFromTemplate([
    {
      label: deleteLabel,
      click: () => {
        targetWindow.webContents.send(
          "conversation-delete-request",
          conversationId,
        );
      },
    },
  ]);
  // popup 弹出菜单
  menu.popup({ window: targetWindow });
});

// 监听注册在应用级的事件；targetWindow 用来在异步聊天结束后，把流式/错误结果准确发回发起 IPC 的那一个浏览器窗口
ipcMain.on("start-chat", async (event, data: createChatProps) => {
  const targetWindow = BrowserWindow.fromWebContents(event.sender);
  if (!targetWindow) {
    return;
  }
  const { messages, providerName, selectedModel, messageId } = data;
  try {
    const { providers } = await readProviderCredentialsFile();
    const persisted = providers[providerName] ?? null;
    const credentialError = validateChatProviderCredentials(
      providerName,
      persisted,
    );
    // 如果凭证错误，则发送错误信息给渲染进程
    if (credentialError) {
      const content: ChatResponseData = {
        messageId,
        data: {
          is_end: true,
          result: `[错误] ${credentialError}`,
          is_error: true,
        },
      };
      targetWindow.webContents.send("chat-response", content);
      return;
    }
    const provider = createProvider(providerName, persisted);
    const stream = await provider.chat(messages, selectedModel);
    for await (const chunk of stream) {
      const content: ChatResponseData = {
        messageId,
        data: chunk,
      };
      targetWindow.webContents.send("chat-response", content);
    }
  } catch (err) {
    // 如果请求失败，则发送错误信息给渲染进程
    console.error("start-chat error:", err);
    const content: ChatResponseData = {
      messageId,
      data: {
        is_end: true,
        result:
          err instanceof Error
            ? `[错误] ${err.message}`
            : "[错误] 请求失败",
        is_error: true, // 标记为错误
      },
    };
    targetWindow.webContents.send("chat-response", content);
  }
});

const createWindow = async () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 675,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  // Open the DevTools.
  mainWindow.webContents.openDevTools();

  // 初始化应用菜单（个性化项仅发事件）
  let settings = { ...DEFAULT_APP_SETTINGS };
  try {
    const raw = await fs.readFile(getAppSettingsPath(), "utf-8");
    settings = normalizeAppSettings(JSON.parse(raw));
  } catch {
    // 首次启动或设置损坏时使用默认值
  }
  appLocale = settings.locale;
  setupApplicationMenu(mainWindow, settings.locale);
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
// protocol需要在 Electron 完成初始化后才能稳定生效，因为它依赖底层的协议注册系统
// 只有保证app就绪后才能使用
app.whenReady().then(async () => {
  // 自定义协议处理器：把 safe-file:// URL 还原为本地绝对路径并读取文件内容。
  // 重点：Windows 下 URL 会把盘符当成 host（如 safe-file://c/Users/...），
  // 所以需要把 host 与 pathname 重新拼回 "C:\" 开头的绝对路径。
  protocol.handle("safe-file", async (request) => {
    // console.log("safe-file request:", request.url);
    try {
      const url = new URL(request.url);
      let pathname = decodeURIComponent(url.pathname);
      const host = decodeURIComponent(url.host);

      // console.log("safe-file host:", host, "pathname:", pathname);

      if (process.platform === "win32") {
        // 1) 如果 host 是单个盘符（c/d/e），说明 URL 形如 safe-file://c/Users/...。
        //    需要拼回 "c:/Users/..."，否则会变成相对路径。
        if (host && /^[a-zA-Z]$/.test(host)) {
          pathname = `${host}:${pathname}`;
        }
        // 2) 处理 safe-file:///C:/Users/... 这类形式，去掉前导 "/" 才是合法盘符路径。
        if (pathname.startsWith("/") && /^[a-zA-Z]:/.test(pathname.slice(1))) {
          pathname = pathname.slice(1);
        } else if (pathname.startsWith("/")) {
          pathname = pathname.slice(1);
        }
      }

      let filePath = path.normalize(pathname);

      // console.log("safe-file path:", filePath);
      // const data = await fs.readFile(filePath);

      // return new Response(data, {
      //   status: 200,
      //   headers: {
      //     "Content-Type":
      //       (lookup(filePath) as string) || "application/octet-stream",
      // },
      // });
      // 通过 net 模块返回数据
      // 这里需要通过pathToFileURL把本地文件路径转换为 file:// URL 的形式，才能被 net.fetch 正确识别和加载。
      const newFilePath = pathToFileURL(filePath).toString();
      return net.fetch(newFilePath);

    } catch (error) {
      console.error("safe-file error:", error);
      return new Response("Not found", { status: 404 });
    }
  });

  await createWindow();
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
