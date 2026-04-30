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

const items: ConversationProps[] = [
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
    name: "OpenAI",
    title: "OpenAI",
    desc: "OpenAI API",
    avatar:
      "https://ts4.tc.mm.bing.net/th/id/OIP-C.9nB0y8FIZ156Iw0csey9NQAAAA?w=108&h=108&c=1&bgcl=3bb53e&r=0&o=7&dpr=2.5&pid=ImgRC&rm=3",
    createdAt: "2024-06-01 00:00:00",
    updatedAt: "2024-06-01 00:00:00",
    models: ["gpt-3.5", "gpt-4.1"],
  },
  {
    id: 2,
    name: "Azure",
    title: "Azure OpenAI",
    desc: "Microsoft Azure OpenAI Service",
    avatar:
      "https://ts4.tc.mm.bing.net/th/id/OIP-C.9nB0y8FIZ156Iw0csey9NQAAAA?w=108&h=108&c=1&bgcl=3bb53e&r=0&o=7&dpr=2.5&pid=ImgRC&rm=3",
    createdAt: "2024-06-02 00:00:00",
    updatedAt: "2024-06-02 00:00:00",
    models: ["gpt-3.5-turbo", "gpt-4"],
  },
];

export { MessageLists, items, providers };