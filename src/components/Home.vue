<template>
  <div class="home">
    <div class="conversation">
      <div class="ml-4 mt-8">
        <ProviderSelect v-model="modelSelect" :items="providers" />
      </div>
      <div class="h-[420px] flex flex-col items-center justify-center">
        <h2 class="mb-3 text-2xl text-gray-700">请使用模型开始对话...</h2>
        <ConversationAera />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import type { ProviderProps } from "../type";
import ProviderSelect from "./ProviderSelect.vue";
import ConversationAera from "./ConversationAera.vue";

// 拿到选择的模型字符串，格式为 "providerId-modelName"，例如 "1-gpt-3.5"
const modelSelect = ref<string>("");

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
</script>
