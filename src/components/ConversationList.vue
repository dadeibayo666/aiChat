<template>
  <div class="conversation-list">
    <div
      v-for="item in items"
      :key="item.id"
      class="item border-gray-300 border-t cursor-pointer bg-white hover:bg-gray-200 p-2"
      @click="handleConversationClick(item.id)"
    >
      <a href="#">
        <div
          class="flex items-center justify-between text-sm leading-5 text-gray-500"
        >
          <span>{{ item.selectedModel }}</span>
          <span>{{ item.updatedAt }}</span>
        </div>
        <!-- truncate是为了在标题过长时显示省略号，保持界面整洁 -->
        <h2 class=" font-semibold leading-6 text-gray-700 truncate">{{ item.title }}</h2>
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ConversationProps } from "../type";

defineProps<{ items: ConversationProps[] }>();
const emit = defineEmits(["selectConversation"]);

function handleConversationClick(conversationId: string) {
  // console.log("点击了对话项");
  // 这里可以添加选择对话的逻辑，例如 emit 事件通知父组件
  emit("selectConversation", conversationId);
}
</script>

<style scoped lang="less"></style>
