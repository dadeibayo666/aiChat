import type { ProviderCredentialsEntry } from "../type";
import { QianFanProvider } from "./QianFanProvider";
import { OpenAIProvider } from "./OpenAIProvider";
import { BaseProvider } from "./BaseProvider";
import { openAiCompatibleDefaultBaseUrl } from "./openAiCompatibleDefaultBaseUrl";
import { getConfigDefaultValue } from "./providerConfigs";
// 清理了未使用的 createRequire 遗留代码。

function trimStr(v: string | undefined): string {
  return (v ?? "").trim();
}

function getConfigValue(
  entries: ProviderCredentialsEntry | null | undefined,
  key: string,
): string {
  if (!entries) {
    return "";
  }
  const item = entries.find((v) => v.key === key);
  return trimStr(item?.value);
}

function tryParseHttpBaseUrl(
  providerName: string,
  raw: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      message: `[${providerName}] baseURL 未填写且没有可用的内置默认地址，请在「设置 → 模型」中填写并保存。`,
    };
  }
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "http:" && u.protocol !== "https:") {
      return {
        ok: false,
        message: `[${providerName}] baseURL 仅支持 http 或 https 协议。`,
      };
    }
    return { ok: true, value: trimmed.replace(/\/+$/, "") };
  } catch {
    return {
      ok: false,
      message: `[${providerName}] baseURL 格式无效（需为完整的 http(s) 地址），请在「设置 → 模型」中检查填写。`,
    };
  }
}

/** 在发起供应商请求前统一校验；通过返回 null，否则返回可直接展示的错误说明 */
export function validateChatProviderCredentials(
  providerName: string,
  persisted: ProviderCredentialsEntry | null,
): string | null {
  switch (providerName) {
    case "Qianfan": {
      const accessKey = getConfigValue(persisted, "accessKey");
      const secretKey = getConfigValue(persisted, "secretKey");
      if (!accessKey && !secretKey) {
        return `[${providerName}] 未找到有效的千帆凭证，请在「设置 → 模型」中填写并保存。`;
      }
      if (!accessKey) {
        return `[${providerName}] Access Key 未填写或仅包含空白，请在「设置 → 模型」中填写并保存。`;
      }
      if (!secretKey) {
        return `[${providerName}] Secret Key 未填写或仅包含空白，请在「设置 → 模型」中填写并保存。`;
      }
      return null;
    }
    case "Aliyun":
    case "DeepSeek": {
      const apiKey = getConfigValue(persisted, "apiKey");
      const userBaseUrl = getConfigValue(persisted, "baseUrl");
      if (!apiKey && !userBaseUrl) {
        return `[${providerName}] 未找到有效的 OpenAI 兼容凭证，请在「设置 → 模型」中填写并保存。`;
      }
      if (!apiKey) {
        return `[${providerName}] API Key 未填写或仅包含空白，请在「设置 → 模型」中填写并保存。`;
      }
      const def =
        getConfigDefaultValue(providerName, "baseUrl") ||
        openAiCompatibleDefaultBaseUrl(providerName);
      const raw = userBaseUrl || trimStr(def);
      const parsed = tryParseHttpBaseUrl(providerName, raw);
      return parsed.ok ? null : parsed.message;
    }
    default:
      return `不支持的模型供应商：${providerName}`;
  }
}

/** 仅做字符串拼接与去尾斜杠；合法性由 `validateChatProviderCredentials` 在发起请求前统一校验 */
function resolveBaseUrl(
  userBase: string | undefined,
  builtInDefault: string,
): string {
  const user = trimStr(userBase);
  const fallback = trimStr(builtInDefault);
  const raw = user || fallback;
  return raw.replace(/\/+$/, "");
}

/**
 * 根据持久化凭证构造 Provider。不在此处对用户输入做校验或抛错；
 * 校验请使用 `validateChatProviderCredentials`（由 `main.ts` 的 `start-chat` 调用）。
 */
export function createProvider(
  providerName: string,
  persisted?: ProviderCredentialsEntry | null,
): BaseProvider {
  switch (providerName) {
    case "Qianfan": {
      return new QianFanProvider(
        getConfigValue(persisted, "accessKey"),
        getConfigValue(persisted, "secretKey"),
      );
    }
    case "Aliyun":
    case "DeepSeek": {
      const defaultBase =
        getConfigDefaultValue(providerName, "baseUrl") ||
        openAiCompatibleDefaultBaseUrl(providerName);
      const baseURL = resolveBaseUrl(
        getConfigValue(persisted, "baseUrl"),
        defaultBase,
      );
      return new OpenAIProvider(getConfigValue(persisted, "apiKey"), baseURL);
    }
    default:
      throw new Error(`Unsupported provider: ${providerName}`);
  }
}
