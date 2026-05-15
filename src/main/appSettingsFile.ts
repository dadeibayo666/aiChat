import { app } from "electron";
import path from "node:path";
import fs from "node:fs/promises";
import type { AppSettings } from "../type";
import { DEFAULT_APP_SETTINGS, normalizeAppSettings } from "../tools";

const APP_SETTINGS_FILE = "app-settings.json";

/** 主进程：获取应用设置路径 */
export function getAppSettingsPath() {
  return path.join(app.getPath("userData"), APP_SETTINGS_FILE);
}

export async function readAppSettingsFile(): Promise<AppSettings> {
  try {
    const raw = await fs.readFile(getAppSettingsPath(), "utf-8");
    return normalizeAppSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_APP_SETTINGS };
  }
}

export async function writeAppSettingsFile(settings: AppSettings) {
  await fs.writeFile(
    getAppSettingsPath(),
    JSON.stringify(settings, null, 2),
    "utf-8",
  );
}
