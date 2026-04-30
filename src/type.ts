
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
}