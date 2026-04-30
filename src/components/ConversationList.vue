<template>
  <div class="conversation-list">
    <div
      v-for="item in items"
      :key="item.id"
      class="item border-gray-300 border-t cursor-pointer bg-white hover:bg-gray-200 p-2"
    >
      <a @click="goToConversation(item.id)">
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
import { useRouter } from "vue-router";
import { ConversationProps } from "../type";

defineProps<{ items: ConversationProps[] }>();

const router = useRouter();
const goToConversation = (id: number) => {
  // 这里可以根据实际情况传递对话ID，例如 router.push(`/conversation/${item.id}`)
  router.push(`/conversation/${id}`); // 示例跳转到 conversation/1
};

</script>

<style scoped lang="less"></style>
