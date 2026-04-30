<template>
  <div
    class="conversation-aera w-[85%] bg-white mt-4 mx-auto mb-5 p-2 rounded-md shadow-sm flex items-center text-gray-800"
  >
    <input
      v-model="inputValue"
      type="text"
      placeholder="请选择一个对话开始聊天..."
      class="w-full bg-transparent border-none focus:outline-none placeholder:text-gray-400 py-2"
    />
    <button
      aria-label="send"
      @click="onCreate"
      class="ml-2 w-8 h-8 rounded-full flex items-center justify-center bg-indigo-300 hover:bg-indigo-400"
    >
      <Icon
        icon="radix-icons:arrow-up"
        class="w-5 h-5 transform scale-120 text-white"
      />
    </button>
  </div>
</template>

<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { ref } from "vue";

const inputValue = ref<string>("");
const onCreate = () => {
  // console.log('发送消息:', inputValue.value);
  // 这里可以添加发送消息的逻辑，例如调用 API 或更新状态
  inputValue.value = ""; // 发送后清空输入框
};
</script>

<style scoped lang="less"></style>
