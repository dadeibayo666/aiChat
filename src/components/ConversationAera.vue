<template>
  <div
    class="conversation-aera w-[85%] bg-white mt-4 mx-auto mb-5 p-2 rounded-md shadow-sm flex flex-col gap-2 text-gray-800"
  >
    <div
      v-if="previewUrl"
      class="flex items-center gap-3 rounded-md border border-gray-200 bg-gray-50 p-2"
    >
      <img
        :src="previewUrl"
        alt="preview"
        class="h-10 w-10 rounded-md object-cover"
      />
      <button
        type="button"
        @click="clearPreview"
        class="text-xs text-gray-500 hover:text-gray-700"
      >
        移除
      </button>
    </div>
    <div class="flex items-center">
      <Icon
        icon="ion:attach"
        @click="triggerFileInput"
        width="28"
        height="28"
        :class="[
          'mr-2',
          disabled
            ? 'text-gray-400 cursor-not-allowed'
            : 'text-gray-800 cursor-pointer hover:text-gray-500',
        ]"
      ></Icon>
      <input
        v-model="inputValue"
        type="text"
        placeholder="请选择一个对话开始聊天..."
        class="w-full bg-transparent border-none focus:outline-none placeholder:text-gray-400 py-2"
      />
      <button
        aria-label="send"
        @click="onCreate"
        :disabled="disabled"
        class="ml-2 w-9 h-8 rounded-full flex items-center justify-center bg-indigo-300 hover:bg-indigo-400 disabled:pointer-events-none"
      >
        <Icon icon="radix-icons:arrow-up" class="w-5 h-5 text-white" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { ref } from "vue";

const props = defineProps<{
  disabled: boolean;
}>();

// 仅用于界面预览（不会写入数据库）
const previewUrl = ref<string | null>(null);
// 记录用户选中的本地文件路径，用于保存到 userData 目录
const selectedPath = ref<string | null>(null);
const clearPreview = () => {
  previewUrl.value = null;
  selectedPath.value = null;
};

// 点击附件图标时触发文件选择（主进程打开系统对话框）
const triggerFileInput = async () => {
  if (props.disabled) {
    return;
  }

  const filePaths = await window.electronAPI.openFileDialog();
  if (!filePaths?.length) {
    return;
  }

  const filePath = filePaths[0];

  selectedPath.value = filePath;

  if (/\.(png|jpe?g|gif|webp|bmp)$/i.test(filePath)) {
    // 仅用于预览，不存入数据库
    previewUrl.value = await window.electronAPI.readImageAsDataUrl(filePath);
  } else {
    previewUrl.value = null;
    console.log("选择了非图片文件");
  }
};

const emit = defineEmits(["sendMessage"]);
const inputValue = ref<string>("");
// 点击发送时：如选择了文件，则先保存到 userData/uploads，再把路径传给父组件
const onCreate = async () => {
  emit("sendMessage", inputValue.value, selectedPath.value); // 通过事件将输入的消息发送给父组件
  inputValue.value = ""; // 发送后清空输入框
  selectedPath.value = null;
  previewUrl.value = null; // 发送后清除预览
};
</script>

<style scoped lang="less"></style>
