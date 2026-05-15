<template>
  <div class="conversation-list">
    <div
      v-for="item in items"
      :key="item.id"
      class="item border-gray-300 border-t cursor-pointer p-2 dark:border-gray-600"
      :class="{
        'bg-white hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700':
          conversationStore.selectedId !== item.id,
        'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600':
          conversationStore.selectedId === item.id,
      }"
      @contextmenu.prevent="onItemContextMenu(item.id)"
    >
      <a @click="goToConversation(item.id)">
        <div
          class="flex items-center justify-between text-sm leading-5 text-gray-500 dark:text-gray-400"
        >
          <span>{{ item.selectedModel }}</span>
          <span>{{ dayjs(item.updatedAt).format("YYYY-MM-DD") }}</span>
        </div>
        <!-- truncate是为了在标题过长时显示省略号，保持界面整洁 -->
        <h2 class="font-semibold leading-6 mt-2 text-gray-700 truncate dark:text-gray-200">
          {{ item.title }}
        </h2>
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import dayjs from "dayjs";
import { ConversationProps } from "../type";
import useConversationStore from "../stores/conversation";
import { db } from "../db";

defineProps<{ items: ConversationProps[] }>();

const conversationStore = useConversationStore();
const router = useRouter();
const goToConversation = (id: number) => {
  // 这里可以根据实际情况传递对话ID，例如 router.push(`/conversation/${item.id}`)
  conversationStore.selectedId = id;
  router.push(`/conversation/${id}`); // 示例跳转到 conversation/1
};

const onItemContextMenu = (id: number) => {
  conversationStore.selectedId = id;
  window.electronAPI.showConversationContextMenu(id);
};

onMounted(() => {
  window.electronAPI.onConversationDeleteRequest(async (id: number) => {
    // 先删消息，再删会话，保持数据一致
    await db.messages.where({ conversationId: id }).delete();
    await db.conversations.delete(id);
    await conversationStore.fetchConversations();
    conversationStore.selectedId = -1;
    if (router.currentRoute.value.path !== "/") {
      await router.push("/");
    }
  });
});
</script>

<style scoped lang="less"></style>
