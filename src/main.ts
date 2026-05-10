import { app, BrowserWindow, ipcMain, dialog, protocol, net } from "electron";
import { createRequire } from "module";
// Some third-party packages (like @baiducloud/qianfan) may be distributed as CommonJS
// and internally use `require`. When the app runs under ESM (package.json type: "module"
// and Vite outputs ESM), `require` is not defined. Use createRequire to load CommonJS modules.
const require = createRequire(import.meta.url);
const { ChatCompletion } = require("@baiducloud/qianfan");
import "dotenv/config";
import { OpenAI } from "openai/client.js";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { createChatProps, ChatResponseData } from "./type";
import { pathTransform } from "./tools";
import { lookup } from "mime-types";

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
import started from "electron-squirrel-startup";

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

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

const createWindow = async () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 675,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  ipcMain.on("start-chat", async (event, data: createChatProps) => {
    console.log("hey", data);
    const { messages, providerName, selectedModel, messageId } = data;
    const transformedMessages = await pathTransform(messages);
    // console.log(transformedMessages);

    // 这里可以执行一些异步操作，比如调用 AI 模型接口，处理聊天逻辑等
    if (providerName === "Qianfan") {
      const client = new ChatCompletion();
      const stream = await client.chat(
        {
          messages: transformedMessages,
          stream: true, //启用流式返回
        },
        selectedModel,
      );
      for await (const chunk of stream as AsyncIterableIterator<any>) {
        const { is_end, result } = chunk;
        const content: ChatResponseData = {
          messageId,
          data: {
            is_end,
            result,
          },
        };
        // 最后通过通信将结果传递给 renderer 进程
        mainWindow.webContents.send("chat-response", content);
      }
    } else if (providerName === "Aliyun") {
      const client = new OpenAI({
        apiKey: process.env.AICHAT_API_KEY,
        baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
      });
      const stream = await client.chat.completions.create({
        messages: transformedMessages as any,
        model: selectedModel,
        stream: true,
      });
      for await (const chunk of stream) {
        const choice = chunk.choices[0];
        const content = {
          messageId,
          data: {
            is_end: choice.finish_reason === "stop",
            result: choice.delta.content || "",
          },
        };
        mainWindow.webContents.send("chat-response", content);
      }
    }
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
    console.log("safe-file request:", request.url);
    try {
      const url = new URL(request.url);
      let pathname = decodeURIComponent(url.pathname);
      const host = decodeURIComponent(url.host);

      console.log("safe-file host:", host, "pathname:", pathname);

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
