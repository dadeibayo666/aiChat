import type { AppLocale } from "../type";

const strings: Record<
  AppLocale,
  {
    newChat: string;
    appSettings: string;
    settingsTitle: string;
    languageLabel: string;
    fontSizeLabel: string;
    localeZh: string;
    localeEn: string;
    homeHint: string;
    chatInputPlaceholder: string;
    removeImagePreview: string;
    selectModelPlaceholder: string;
    themeLabel: string;
    themeDark: string;
    themeLight: string;
    themeSystem: string;
    accentLabel: string;
    accentLockedHint: string;
    settingsTabGeneral: string;
    settingsTabModels: string;
    modelsAccessKey: string;
    modelsSecretKey: string;
    modelsApiKey: string;
    modelsBaseUrl: string;
    modelsBaseUrlPlaceholder: string;
    modelsSave: string;
    modelsCancel: string;
    modelsAccessKeyPlaceholder: string;
    modelsSecretKeyPlaceholder: string;
    modelsApiKeyPlaceholder: string;
    modelsEmptyProviders: string;
  }
> = {
  zh: {
    newChat: "新建对话",
    appSettings: "应用设置",
    settingsTitle: "应用设置",
    languageLabel: "界面语言",
    fontSizeLabel: "字体大小（像素）",
    localeZh: "中文",
    localeEn: "English",
    homeHint: "请使用模型开始对话...",
    chatInputPlaceholder: "请选择一个对话开始聊天...",
    removeImagePreview: "移除",
    selectModelPlaceholder: "请选择模型...",
    themeLabel: "主题",
    themeDark: "深色",
    themeLight: "浅色",
    themeSystem: "跟随系统",
    accentLabel: "主题色",
    accentLockedHint: "跟随系统时固定为紫色，不可更改",
    settingsTabGeneral: "通用设置",
    settingsTabModels: "模型设置",
    modelsAccessKey: "Access Key",
    modelsSecretKey: "Secret Key",
    modelsApiKey: "apiKey",
    modelsBaseUrl: "baseURL",
    modelsBaseUrlPlaceholder: "已预填官方地址，可按需修改",
    modelsSave: "保存",
    modelsCancel: "取消",
    modelsAccessKeyPlaceholder: "请填写千帆控制台的 Access Key",
    modelsSecretKeyPlaceholder: "请填写千帆控制台的 Secret Key",
    modelsApiKeyPlaceholder: "请填写供应商控制台提供的 API Key",
    modelsEmptyProviders: "暂无模型供应商数据，请返回首页或重启应用。",
  },
  en: {
    newChat: "New chat",
    appSettings: "Settings",
    settingsTitle: "App settings",
    languageLabel: "Language",
    fontSizeLabel: "Font size (px)",
    localeZh: "Chinese",
    localeEn: "English",
    homeHint: "Pick a model to start chatting...",
    chatInputPlaceholder: "Select a conversation to start chatting...",
    removeImagePreview: "Remove",
    selectModelPlaceholder: "Select a model...",
    themeLabel: "Theme",
    themeDark: "Dark",
    themeLight: "Light",
    themeSystem: "System",
    accentLabel: "Accent color",
    accentLockedHint: "Purple only while matching system theme.",
    settingsTabGeneral: "General",
    settingsTabModels: "Models",
    modelsAccessKey: "Access Key",
    modelsSecretKey: "Secret Key",
    modelsApiKey: "apiKey",
    modelsBaseUrl: "baseURL",
    modelsBaseUrlPlaceholder: "Official URL prefilled; edit if needed",
    modelsSave: "Save",
    modelsCancel: "Cancel",
    modelsAccessKeyPlaceholder: "Qianfan console Access Key",
    modelsSecretKeyPlaceholder: "Qianfan console Secret Key",
    modelsApiKeyPlaceholder: "API key from your provider",
    modelsEmptyProviders: "No providers loaded. Open the app home first.",
  },
};

export function getAppStrings(locale: AppLocale) {
  return strings[locale];
}
