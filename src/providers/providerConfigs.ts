import { openAiCompatibleDefaultBaseUrl } from "./openAiCompatibleDefaultBaseUrl";

export interface ProviderConfigItem {
  key: string;
  label: "accessKey" | "secretKey" | "apiKey" | "baseUrl";
  inputType: "text" | "password" | "url";
  defaultValue?: string;
}

function openAiCompatibleConfig(providerName: string): ProviderConfigItem[] {
  return [
    {
      key: "apiKey",
      label: "apiKey",
      inputType: "password",
      defaultValue: "",
    },
    {
      key: "baseUrl",
      label: "baseUrl",
      inputType: "url",
      defaultValue: openAiCompatibleDefaultBaseUrl(providerName),
    },
  ];
}

/** 供应商字段定义：简单 key/value 结构，设置页与主进程共用 */
export const providerConfigs: Record<string, ProviderConfigItem[]> = {
  Qianfan: [
    { key: "accessKey", label: "accessKey", inputType: "text", defaultValue: "" },
    { key: "secretKey", label: "secretKey", inputType: "password", defaultValue: "" },
  ],
  Aliyun: openAiCompatibleConfig("Aliyun"),
  DeepSeek: openAiCompatibleConfig("DeepSeek"),
};

export function getProviderConfigItems(providerName: string): ProviderConfigItem[] {
  return providerConfigs[providerName] ?? [];
}

export function getConfigDefaultValue(providerName: string, key: string): string {
  const item = getProviderConfigItems(providerName).find((v) => v.key === key);
  return item?.defaultValue ?? "";
}
