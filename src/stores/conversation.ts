import { defineStore } from 'pinia';
import { db } from '../db';
import type { ConversationProps } from '../type';

export interface ConversationState { 
  conversationItems: ConversationProps[];
  selectedId: number;
}

const useConversationStore = defineStore("conversation", {
  state: (): ConversationState => ({
    conversationItems: [],
    selectedId: -1,
  }),
  actions: {
    // 获取对话列表数据
    async fetchConversations() {
      this.conversationItems = await db.conversations.toArray();
    },
    // 创建新对话
    async createConversation(newData: Omit<ConversationProps, "id">) {
      const newId = await db.conversations.add(newData);
      // 把新对话添加到列表中
      this.conversationItems.push({
        id: newId,
        ...newData
      });
      return newId;
    },
  },
  getters: {
    getConversationById: (state) => {
      return (id: number) => state.conversationItems.find(item => item.id === id);
    }
  }
});

export default useConversationStore;