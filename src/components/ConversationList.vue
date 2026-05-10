<template>
  <div class="conversation-list">
    <div
      v-for="item in items"
      :key="item.id"
      class="item border-gray-300 border-t cursor-pointer p-2"
      :class="{
        'bg-white hover:bg-gray-100': conversationStore.selectedId !== item.id,
        'bg-gray-100 hover:bg-gray-200':
          conversationStore.selectedId === item.id,
      }"
    >
      <a @click="goToConversation(item.id)">
        <div
          class="flex items-center justify-between text-sm leading-5 text-gray-500"
        >
          <span>{{ item.selectedModel }}</span>
          <span>{{ dayjs(item.updatedAt).format("YYYY-MM-DD") }}</span>
        </div>
        <!-- truncate是为了在标题过长时显示省略号，保持界面整洁 -->
        <h2 class="font-semibold leading-6 text-gray-700 truncate">
          {{ item.title }}
        </h2>
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from "vue-router";
import dayjs from "dayjs";
import { ConversationProps } from "../type";
import useConversationStore from "../stores/conversation";

defineProps<{ items: ConversationProps[] }>();

const conversationStore = useConversationStore();
const router = useRouter();
const goToConversation = (id: number) => {
  // 这里可以根据实际情况传递对话ID，例如 router.push(`/conversation/${item.id}`)
  conversationStore.selectedId = id;
  router.push(`/conversation/${id}`); // 示例跳转到 conversation/1
};
</script>

<style scoped lang="less"></style>
