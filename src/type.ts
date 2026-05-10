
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
export type MessageStatus = "loading" | "streaming" | "finished";

export interface MessageProps { 
  id: number;
  conversationId: number;
  content: string;
  type: "question" | "answer";
  status?: MessageStatus;
  createdAt: string;
  updatedAt: string;
  imagePath?: string;
}

export type ImessagesType = { role: string; content: string; imagePath?: string }[];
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
  };
}

// 定义callback函数类型
export type ChatResponseCallback = (data: ChatResponseData) => void;

// 定义messageList组件的ref类型
export interface MessageListInstance {
  ref: HTMLDivElement;
}