/**
 * 仅含 OpenAI 兼容厂商的默认 Base URL，无 Node / 供应商 SDK 依赖。
 * 渲染进程（设置页）可安全 import，勿从 `createProvider.ts` 再导出以免拉进 QianFanProvider。
 */
const OPENAI_COMPAT_DEFAULT_BASE: Record<string, string> = {
  Aliyun: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  DeepSeek: "https://api.deepseek.com",
};

/** 未知 name 返回空串 */
export function openAiCompatibleDefaultBaseUrl(providerName: string): string {
  return OPENAI_COMPAT_DEFAULT_BASE[providerName] ?? "";
}
