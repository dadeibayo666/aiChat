import { app } from "electron";
import path from "node:path";
import fs from "node:fs/promises";
import type {
  ProviderCredentialsEntry,
  ProviderCredentialsPayload,
} from "../type";

export const PROVIDER_CREDENTIALS_FILE = "provider-credentials.json";

export function getProviderCredentialsPath(): string {
  // 获取用户数据目录，并拼接文件名
  return path.join(app.getPath("userData"), PROVIDER_CREDENTIALS_FILE);
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

// 规范化凭证条目，确保每个字段都是字符串
function normalizeEntry(raw: unknown): ProviderCredentialsEntry | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  const normalized: ProviderCredentialsEntry = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      continue;
    }
    if (typeof item.key !== "string") {
      continue;
    }
    normalized.push({
      key: item.key,
      value: item.value ?? "",
    });
  }
  return normalized;
}

// 读取凭证文件，返回 ProviderCredentialsPayload 对象
export async function readProviderCredentialsFile(): Promise<ProviderCredentialsPayload> {
  const fp = getProviderCredentialsPath();
  try {
    const raw = JSON.parse(await fs.readFile(fp, "utf-8")) as unknown;
    if (!isRecord(raw)) {
      return { providers: {} };
    }
    const pr = raw.providers;
    if (!isRecord(pr)) {
      return { providers: {} };
    }
    // 创建一个空的记录对象，用于存储规范化后的凭证条目
    const providers: Record<string, ProviderCredentialsEntry> = {};
    // 遍历凭证对象中的每个条目，并规范化
    for (const [name, val] of Object.entries(pr)) {
      const entry = normalizeEntry(val);
      if (entry) {
        providers[name] = entry;
      }
    }
    return { providers };
  } catch {
    return { providers: {} };
  }
}

// 写入凭证文件，将 ProviderCredentialsPayload 对象序列化为 JSON 字符串
export async function writeProviderCredentialsFile(
  payload: ProviderCredentialsPayload,
): Promise<void> {
  const fp = getProviderCredentialsPath();
  await fs.writeFile(fp, JSON.stringify(payload, null, 2), "utf-8");
}

// 合并凭证，将部分凭证对象与当前凭证对象合并，并返回新的 ProviderCredentialsPayload 对象
export async function mergeProviderCredentials(
  partial: Record<string, ProviderCredentialsEntry>,
): Promise<ProviderCredentialsPayload> {
  const current = await readProviderCredentialsFile();
  const merged: ProviderCredentialsPayload = {
    providers: { ...current.providers, ...partial },
  };
  await writeProviderCredentialsFile(merged);
  return merged;
}
