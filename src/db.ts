import { Dexie, type EntityTable } from "dexie";
import type { ProviderProps, MessageProps, ConversationProps } from "./type";
import { providers } from "./testData";

const db = new Dexie("AiChatDatabase") as Dexie & {
  providers: EntityTable<ProviderProps, "id">;
  messages: EntityTable<MessageProps, "id">;
  conversations: EntityTable<ConversationProps, "id">;
};

// Schema declaration:
db.version(1).stores({
  providers: "++id, name", // primary key "id" (for the runtime!)
  messages: "++id, conversationId",
  conversations: "++id, providerId",
});

// 开始的大模型供应商需要初始化在界面中 供用户选择
export const initProviders = async () => {
  const count = await db.providers.count();
  if (count === 0) {
    await db.providers.bulkAdd(providers);
  }
} 


export { db };
