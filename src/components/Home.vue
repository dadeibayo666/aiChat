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
import ProviderSelect from "./ProviderSelect.vue";
import ConversationAera from "./ConversationAera.vue";
import { providers } from "../testData";

// 拿到选择的模型字符串，格式为 "providerId-modelName"，例如 "1-gpt-3.5"
const modelSelect = ref<string>("");

</script>
