<template>
  <div class="h-screen flex items-center justify-between">
    <div class="w-75 h-full bg-gray-200 border-r border-gray-300">
      <div class="h-[90%] overflow-y-auto">
        <ConversationList
          :items="items"
          @select-conversation="handleSelectConversation"
        />
      </div>
      <div class="h-[10%] grid grid-cols-2 gap-2 p-2">
        <RouterLink to="/">
          <button
            class="inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-400 text-white rounded-md shadow-sm hover:bg-indigo-500 active:translate-y-0.5 transition-transform focus:outline-none focus:ring-2 focus:ring-sky-300"
          >
            <Icon icon="radix-icons:chat-bubble" class="w-5 h-5 text-white" />
            <span class="leading-none">新建对话</span>
          </button>
        </RouterLink>
        <RouterLink to="/settings">
          <button
            class="group inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-50 text-slate-700 border border-indigo-400 rounded-md hover:shadow-sm hover:bg-indigo-500 hover:text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            <Icon
              icon="radix-icons:gear"
              class="w-5 h-5 group-hover:text-white"
            />
            <span class="leading-none group-hover:text-white">应用设置</span>
          </button>
        </RouterLink>
      </div>
    </div>
    <div class="h-full flex-1">
      <RouterView />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { RouterLink, RouterView, useRouter } from "vue-router";
import type { ConversationProps } from "./type";
import ConversationList from "./components/ConversationList.vue";

// 拿到选择的模型字符串，格式为 "providerId-modelName"，例如 "1-gpt-3.5"

const items: ConversationProps[] = [
  {
    id: "1",
    title: "对话1",
    selectedModel: "gpt-3.5-turbo",
    createdAt: "2024-06-01 10:00:00",
    updatedAt: "2024-06-01 10:05:00",
    providerId: 1,
  },
  {
    id: "2",
    title: "对话2",
    selectedModel: "gpt-4",
    createdAt: "2024-06-02 11:00:00",
    updatedAt: "2024-06-02 11:10:00",
    providerId: 1,
  },
  {
    id: "3",
    title: "对话3",
    selectedModel: "gpt-3.5-turbo",
    createdAt: "2024-06-03 12:00:00",
    updatedAt: "2024-06-03 12:15:00",
    providerId: 1,
  },
  {
    id: "4",
    title: "对话4对话4对话4对话4对话4对话4对话4对话4对话4",
    selectedModel: "gpt-4",
    createdAt: "2024-06-04 13:00:00",
    updatedAt: "2024-06-04 13:20:00",
    providerId: 1,
  },
  {
    id: "5",
    title: "对话5",
    selectedModel: "gpt-3.5-turbo",
    createdAt: "2024-06-05 14:00:00",
    updatedAt: "2024-06-05 14:25:00",
    providerId: 1,
  },
  {
    id: "6",
    title: "对话6",
    selectedModel: "gpt-4",
    createdAt: "2024-06-06 15:00:00",
    updatedAt: "2024-06-06 15:30:00",
    providerId: 1,
  },
  {
    id: "7",
    title: "对话7",
    selectedModel: "gpt-3.5-turbo",
    createdAt: "2024-06-07 16:00:00",
    updatedAt: "2024-06-07 16:35:00",
    providerId: 1,
  },
  {
    id: "8",
    title: "对话8",
    selectedModel: "gpt-4",
    createdAt: "2024-06-08 17:00:00",
    updatedAt: "2024-06-08 17:40:00",
    providerId: 1,
  },
];

const router = useRouter();

function handleSelectConversation(conversationId: string) {
  // 这里可以添加处理选择对话的逻辑，例如更新当前选中的对话状态
  // route.push(`/conversation/${conversationId}`); // 示例：点击对话项后导航到对应的对话页面
  router.push('/conversation/');
}
</script>
