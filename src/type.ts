
// 定义对话列表项的类型
export interface ConversationProps {
  id: number;
  title: string;
  selectedModel: string;
  createdAt: string;
  updatedAt: string;
  providerId: number;
}

// 定义模型供应商的类型
export interface ProviderProps { 
  id: number;
  name: string;
  title?: string;
  desc?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
  models: string[];
}

// 定义对话中消息项的类型
export type MessageStatus = "loading" | "streaming" | "finished" | "error";

export type AttachmentKind = "image" | "document" | "code";

export interface MessageAttachment {
  kind: AttachmentKind;
  path: string;
  name?: string;
  mimeType?: string;
  size?: number;
}

export interface MessageProps { 
  id: number;
  conversationId: number;
  content: string;
  type: "question" | "answer";
  status?: MessageStatus;
  createdAt: string;
  updatedAt: string;
  attachment?: MessageAttachment;
}

export interface ChatMessage {
  role: string;
  content: string;
  attachment?: MessageAttachment;
}

export type ImessagesType = ChatMessage[];
// 创建新对话时传递给主进程的信息
export interface createChatProps {
  messages: ImessagesType;
  providerName: string;
  selectedModel: string;
  messageId: number;
}

// 定义主进程发送给渲染进程的聊天响应数据类型
export interface ChatResponseData {
  messageId: number;
  data: {
    is_end: boolean;
    result: string;
    is_error?: boolean;
  };
}

// 定义callback函数类型
export type ChatResponseCallback = (data: ChatResponseData) => void;

// 定义messageList组件的ref类型
export interface MessageListInstance {
  ref: HTMLDivElement;
}

// 定义chunk的数据类型
export interface unifiedChunkProps {
  is_end: boolean;
  result: string;
}

/** 应用设置：界面语言 */
export type AppLocale = "zh" | "en";

/** 外观：浅色 / 深色 / 跟随系统（系统由 matchMedia 解析） */
export type AppThemeMode = "light" | "dark" | "system";

/** 主题色，与 Button 色板一致，用于全局强调色 */
export type AppAccentColor = "green" | "indigo" | "blue" | "yellow";

/** 应用设置：持久化到 userData/app-settings.json */
export interface AppSettings {
  locale: AppLocale;
  fontSize: number;
  themeMode: AppThemeMode;
  accentColor: AppAccentColor;
}

/** 动态凭证项：按 key/value 保存，适配不同供应商的不同字段 */
export interface ProviderConfigItem {
  key: string;
  value: any;
}

/** 每个供应商对应一组凭证项 */
export type ProviderCredentialsEntry = ProviderConfigItem[];

/** 主进程读写的完整凭证文件结构 */
export interface ProviderCredentialsPayload {
  providers: Record<string, ProviderCredentialsEntry>;
}