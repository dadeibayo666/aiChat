import { defineStore } from "pinia";
import { db } from "../db";
import type { MessageProps, ChatResponseData, MessageStatus } from "../type";
import { P } from "vue-router/dist/router-CWoNjPRp.mjs";

export interface MessagesState {
  messagesItems: MessageProps[];
}

const useMessagesStore = defineStore("messages", {
  state: (): MessagesState => ({
    messagesItems: [],
  }),
  actions: {
    // 获取消息列表数据
    async fetchMessagesByConversationId(conversationId: number) {
      this.messagesItems = await db.messages
        .where({ conversationId })
        .toArray();
    },
    // 创建新对话
    async createMessage(newData: Omit<MessageProps, "id">) {
      const newId = await db.messages.add(newData);
      // 把新对话添加到列表中
      this.messagesItems.push({
        id: newId,
        ...newData,
      });
      return newId;
    },
    async updateMessage(messageId: number, updateData: Partial<MessageProps>) {
      // 更新数据库
      const currentMessage = this.messagesItems.find(
        (item: MessageProps) => item.id === messageId,
      );
      if (currentMessage) {
        // const updateMessage = {
        //   status: data.is_end ? "finished" : ("streaming" as MessageStatus),
        //   updatedAt: new Date().toISOString(),
        //   ...(!data.is_end && {
        //     content: currentMessage.content + data.result,
        //   }),
        // };
        // 把大模型回复的信息更新到回复的信息里
        await db.messages.update(messageId, updateData);

        // 实时更新界面内容
        // 拿到当前需要更新的消息的index
        const index = this.messagesItems.findIndex(
          (item: MessageProps) => item.id === messageId,
        );
        if (index !== -1) {
          this.messagesItems[index] = {
            ...this.messagesItems[index],
            ...updateData,
          };
        }
      }
    },
  },
  getters: {
    getLastQuestion: (state) => (conversationId: number) => {
      return state.messagesItems.findLast(
        (item) =>
          item.conversationId === conversationId && item.type === "question",
      );
    },
    isMessageLoading: (state) => {
      return state.messagesItems.some(
        (item) => item.status === "loading" || item.status === "streaming",
      );
    },
  },
});

export default useMessagesStore;
