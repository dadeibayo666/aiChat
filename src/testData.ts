import { ConversationProps } from "./type";
import { MessageProps } from "./type";
import { ProviderProps } from "./type";

const MessageLists: MessageProps[] = [
  {
    id: 1,
    conversationId: 1,
    content: "Hello, how can I help you?",
    type: "answer",
    createdAt: "2023-01-01 10:00:00",
    updatedAt: "2023-01-01 10:00:00",
  },
  {
    id: 2,
    conversationId: 1,
    content: "What is the capital of France?",
    type: "question",
    createdAt: "2023-01-01 10:01:00",
    updatedAt: "2023-01-01 10:01:00",
  },
  {
    id: 3,
    conversationId: 1,
    content: "The capital of France is Paris.",
    type: "answer",
    createdAt: "2023-01-01 10:02:00",
    updatedAt: "2023-01-01 10:02:00",
  },
  {
    id: 4,
    conversationId: 1,
    content: "What is the population of Paris?",
    type: "question",
    createdAt: "2023-01-01 10:03:00",
    updatedAt: "2023-01-01 10:03:00",
  },
  {
    id: 5,
    conversationId: 2,
    content: "The population of Paris is about 2.1 million.",
    type: "answer",
    createdAt: "2023-01-01 10:04:00",
    updatedAt: "2023-01-01 10:04:00",
  },
  {
    id: 6,
    conversationId: 2,
    content: "What is the weather like in Paris?",
    type: "question",
    createdAt: "2023-01-01 10:05:00",
    updatedAt: "2023-01-01 10:05:00",
  },
  {
    id: 7,
    conversationId: 1,
    content: "The weather in Paris is sunny.",
    type: "answer",
    status: "loading",
    createdAt: "2023-01-01 10:06:00",
    updatedAt: "2023-01-01 10:06:00",
  },
];

const conversations: ConversationProps[] = [
  {
    id: 1,
    title: "对话1",
    selectedModel: "gpt-3.5-turbo",
    createdAt: "2024-06-01 10:00:00",
    updatedAt: "2024-06-01 10:05:00",
    providerId: 1,
  },
  {
    id: 2,
    title: "对话2",
    selectedModel: "gpt-4",
    createdAt: "2024-06-02 11:00:00",
    updatedAt: "2024-06-02 11:10:00",
    providerId: 1,
  },
  {
    id: 3,
    title: "对话3",
    selectedModel: "gpt-3.5-turbo",
    createdAt: "2024-06-03 12:00:00",
    updatedAt: "2024-06-03 12:15:00",
    providerId: 1,
  },
  {
    id: 4,
    title: "对话4对话4对话4对话4对话4对话4对话4对话4对话4",
    selectedModel: "gpt-4",
    createdAt: "2024-06-04 13:00:00",
    updatedAt: "2024-06-04 13:20:00",
    providerId: 1,
  },
  {
    id: 5,
    title: "对话5",
    selectedModel: "gpt-3.5-turbo",
    createdAt: "2024-06-05 14:00:00",
    updatedAt: "2024-06-05 14:25:00",
    providerId: 1,
  },
  {
    id: 6,
    title: "对话6",
    selectedModel: "gpt-4",
    createdAt: "2024-06-06 15:00:00",
    updatedAt: "2024-06-06 15:30:00",
    providerId: 1,
  },
  {
    id: 7,
    title: "对话7",
    selectedModel: "gpt-3.5-turbo",
    createdAt: "2024-06-07 16:00:00",
    updatedAt: "2024-06-07 16:35:00",
    providerId: 1,
  },
  {
    id: 8,
    title: "对话8",
    selectedModel: "gpt-4",
    createdAt: "2024-06-08 17:00:00",
    updatedAt: "2024-06-08 17:40:00",
    providerId: 1,
  },
];

const providers: ProviderProps[] = [
  {
    id: 1,
    name: "Qianfan",
    title: "百度千帆",
    desc: "文心一言 百度出品",
    avatar:
      "https://tse1-mm.cn.bing.net/th/id/OIP-C.zrwuSwCELjJvNNAIzMsrggAAAA?w=84&h=84&c=7&r=0&o=7&dpr=2.5&pid=1.7&rm=3",
    createdAt: "2025-07-01 00:00:00",
    updatedAt: "2026-03-01 00:00:00",
    models: [
      "ERNIE-X1-Turbo-32K",
      "ERNIE-4.5-Turbo-128K",
      "ERNIE-4.5-Turbo-VL",
    ],
  },
  {
    id: 2,
    name: "Aliyun",
    title: "阿里云百炼",
    desc: "通义千问",
    avatar:
      "data:image/webp;base64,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",
    createdAt: "2025-06-02 00:00:00",
    updatedAt: "2026-03-02 00:00:00",
    models: [
      "qwen3.6-plus",
      "qwen3.6-flash",
      "qwen3-vl-plus",
      "qwen-long-latest",
    ],
  },
  {
    id: 3,
    name: "DeepSeek",
    title: "DeepSeek",
    desc: "DeepSeek AI 搜索引擎",
    avatar:
      "https://s1.aigei.com/src/img/png/03/0305d15156154b85a80848ae4edd22ab.png?imageMogr2/auto-orient/thumbnail/!282x282r/gravity/Center/crop/282x282/quality/85/%7CimageView2/2/w/282&e=2051020800&token=P7S2Xpzfz11vAkASLTkfHN7Fw-oOZBecqeJaxypL:eFZ0GvEP17SkCu1zdapd0tTtlTw=",
    createdAt: "2026-03-02 00:00:00",
    updatedAt: "2026-05-02 00:00:00",
    models: ["deepseek-v4-flash", "deepseek-v4-pro"],
  },
];

export { MessageLists, conversations, providers };
