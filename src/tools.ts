import fs from "node:fs/promises";
import { lookup } from "mime-types";
import type {
  AppAccentColor,
  AppLocale,
  AppSettings,
  AppThemeMode,
  ImessagesType,
} from "./type";

/** 工具：路径转换 */
export async function pathTransform(messages: ImessagesType) {
  const transformedMessages = [];
  for (const msg of messages) {
    // 声明一个变量覆盖原来的 content，默认值是文本内容
    let transformMsgContent: string | any[];
    if (msg.imagePath) {
      // 如果消息中存在 imagePath，则将其转换为 base64 数据 URL
      const imageBuffer = await fs.readFile(msg.imagePath);
      const imageBase64 = imageBuffer.toString("base64");
      // lookup(msg.imagePath) 可以根据文件路径自动推断 MIME 类型
      const mimeType = lookup(msg.imagePath);
      transformMsgContent = [
        {
          type: "text",
          text: msg.content,
        },
        {
          type: "image_url",
          image_url: {
            url: `data:${mimeType};base64,${imageBase64}`,
          },
        },
      ];
    } else {
      // 如果没有 imagePath，则保持原来的文本内容
      transformMsgContent = msg.content;
    }
    transformedMessages.push({
      role: msg.role,
      content: transformMsgContent,
    });
  }
  return transformedMessages;
}

// ---------------------------------------------------------------------------
// 应用设置（读写 userData/app-settings.json 前后在主进程与渲染进程共用）
// ---------------------------------------------------------------------------

/** 磁盘/IPC 未返回有效数据时使用的默认应用设置 */
export const DEFAULT_APP_SETTINGS: AppSettings = {
  locale: "zh",
  fontSize: 16,
  themeMode: "light",
  accentColor: "indigo",
};

/**
 * 将任意 JSON 反序列化结果规范为合法的 AppSettings。
 * 用于主进程读文件、合并部分保存字段，避免损坏或缺字段的配置污染运行态。
 */
export function normalizeAppSettings(raw: unknown): AppSettings {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_APP_SETTINGS };
  }
  const o = raw as Record<string, unknown>;
  const locale: AppLocale = o.locale === "en" ? "en" : "zh";
  let fontSize = Number(o.fontSize);
  if (!Number.isFinite(fontSize)) {
    fontSize = DEFAULT_APP_SETTINGS.fontSize;
  }
  fontSize = Math.round(Math.min(22, Math.max(12, fontSize)));

  const themeRaw = o.themeMode;
  const themeMode: AppThemeMode =
    themeRaw === "dark" || themeRaw === "system" || themeRaw === "light"
      ? themeRaw
      : "light";

  const accentRaw = o.accentColor;
  const accentPalette: AppAccentColor[] = ["green", "indigo", "blue", "yellow"];
  const accentColor: AppAccentColor = accentPalette.includes(
    accentRaw as AppAccentColor,
  )
    ? (accentRaw as AppAccentColor)
    : "indigo";

  /* 跟随系统时统一使用 indigo 作为强调色，与浅色/深色下用户自选色区分 */
  const resolvedAccent =
    themeMode === "system" ? "indigo" : accentColor;

  return { locale, fontSize, themeMode, accentColor: resolvedAccent };
}

