import { BrowserWindow, ipcMain } from "electron";
import type { AppSettings } from "../type";
import { normalizeAppSettings } from "../tools";
import { setupApplicationMenu } from "./appMenu";
import { readAppSettingsFile, writeAppSettingsFile } from "./appSettingsFile";

type RegisterAppSettingsIpcOptions = {
  setLocale: (locale: AppSettings["locale"]) => void;
};

export function registerAppSettingsIpc({
  setLocale,
}: RegisterAppSettingsIpcOptions) {
  /** 主进程：读取应用设置 */
  ipcMain.handle("read-app-settings", async () => {
    const settings = await readAppSettingsFile();
    setLocale(settings.locale);
    return settings;
  });

  /** 主进程：保存应用设置 */
  ipcMain.handle(
    "save-app-settings",
    async (_event, partial: Partial<AppSettings>) => {
      const current = await readAppSettingsFile();
      const merged = normalizeAppSettings({
        ...current,
        ...(partial && typeof partial === "object" ? partial : {}),
      });

      setLocale(merged.locale);
      await writeAppSettingsFile(merged);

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
}
