<template>
  <div class="h-full flex flex-col min-h-0">
    <div v-if="currentConversation" class="w-full bg-gray-100 border-b border-gray-200 flex items-center justify-between p-2">
      <h3 class=" font-semibold text-gray-800 ml-2">{{ currentConversation.title }}</h3>
      <span class=" text-sm text-gray-500">{{ currentConversation.updatedAt }}</span>
    </div>
    <div class="flex-1 w-[85%] mx-auto p-2 overflow-auto min-h-0">
      <MessageList :messages="filteredMessages" />
    </div>
    <div class="flex-none flex items-center justify-center p-2">
      <ConversationAera />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import MessageList from "./MessageList.vue";
import ConversationAera from "./ConversationAera.vue";
import type { ConversationProps, MessageProps } from "../type";
import { MessageLists, items } from "../testData";

const route = useRoute();
let conversationId = parseInt(route.params.id as string);
const filteredMessages = ref<MessageProps[]>([]);
filteredMessages.value = MessageLists.filter(
  (message) => message.conversationId === conversationId
);
const currentConversation = ref<ConversationProps>();
currentConversation.value = items.find((item) => item.id === conversationId);
watch(
  () => route.params.id,
  (newId) => {
    conversationId = parseInt(newId as string);
    filteredMessages.value = MessageLists.filter(
      (message) => message.conversationId === conversationId
    );
    currentConversation.value = items.find((item) => item.id === conversationId);
  }
)
</script>
