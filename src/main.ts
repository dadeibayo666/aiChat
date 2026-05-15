import { app, BrowserWindow } from "electron";
import "dotenv/config";
// import { OpenAI } from "openai/client.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AppSettings } from "./type";
import { DEFAULT_APP_SETTINGS } from "./tools";
import { setupApplicationMenu } from "./main/appMenu";
import { readAppSettingsFile } from "./main/appSettingsFile";
import { registerAppSettingsIpc } from "./main/appSettingsIpc";
import { registerConversationIpc } from "./main/conversationIpc";
import { registerFileIpc } from "./main/fileIpc";
import { registerProviderCredentialsIpc } from "./main/providerCredentialsIpc";
import {
  registerSafeFileProtocolHandler,
  registerSafeFileSchemePrivileges,
} from "./main/safeFileProtocol";
import { handleSquirrelStartup } from "./main/squirrelStartup";

registerSafeFileSchemePrivileges();

// ESM: emulate __filename and __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (handleSquirrelStartup()) {
  app.quit();
}

let appLocale: AppSettings["locale"] = DEFAULT_APP_SETTINGS.locale;

registerAppSettingsIpc({
  setLocale: (locale) => {
    appLocale = locale;
  },
});
registerProviderCredentialsIpc();
registerFileIpc();
registerConversationIpc({
  getLocale: () => appLocale,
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

  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools();
  }

  // 初始化应用菜单（个性化项仅发事件）
  const settings = await readAppSettingsFile();
  appLocale = settings.locale;
  setupApplicationMenu(mainWindow, settings.locale);
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
// protocol需要在 Electron 完成初始化后才能稳定生效，因为它依赖底层的协议注册系统
// 只有保证app就绪后才能使用
app.whenReady().then(async () => {
  registerSafeFileProtocolHandler();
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
