<template>
  <div
    class="conversation-aera w-[85%] bg-white mt-3 mx-auto mb-5 p-2 rounded-md shadow-sm flex flex-col gap-1 text-gray-800 dark:bg-gray-800 dark:text-gray-100 dark:shadow-gray-900/40"
  >
    <div v-if="selectedAttachment" class="flex items-start gap-2">
      <div
        class="flex max-w-full items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-600 dark:bg-gray-700/80"
      >
        <img
          v-if="selectedAttachment.kind === 'image' && previewUrl"
          :src="previewUrl"
          alt="preview"
          class="h-12 w-12 rounded-md object-cover"
        />
        <div
          v-else
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-red-500 text-white"
        >
          <Icon :icon="attachmentIcon" width="30" height="30" />
        </div>
        <div class="min-w-0">
          <div class="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {{ selectedAttachment.name || getFileName(selectedAttachment.path) }}
          </div>
          <div class="mt-0.5 text-xs uppercase text-gray-500 dark:text-gray-400">
            {{ attachmentMetaText }}
          </div>
        </div>
        <button
          type="button"
          @click="clearPreview"
          class="ml-2 shrink-0 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          {{ t.removeImagePreview }}
        </button>
      </div>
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
            : 'text-gray-800 cursor-pointer hover:text-gray-500 dark:text-gray-200 dark:hover:text-gray-400',
        ]"
      ></Icon>
      <input
        v-model="inputValue"
        type="text"
        :placeholder="t.chatInputPlaceholder"
        class="w-full bg-transparent border-none focus:outline-none placeholder:text-gray-400 py-2 dark:text-gray-100"
        @keydown.enter="onInputEnter"
      />
      <Button
        circle
        aria-label="send"
        icon-name="radix-icons:arrow-up"
        :disabled="disabled"
        class="ml-2 shrink-0"
        @click="onCreate"
      />
    </div>
    <ToastAlert
      v-model:open="unsupportedFileToastOpen"
      description="不支持上传该文件类型"
    />
  </div>
</template>

<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { computed, ref } from "vue";
import Button from "./Button.vue";
import ToastAlert from "./ToastAlert.vue";
import { useAppSettings } from "../composables/useAppSettings";
import { getAppStrings } from "../locale/appStrings";
import type { MessageAttachment } from "../type";
import {
  getAttachmentIcon,
  getAttachmentMetaText,
} from "../utils/attachmentDisplay";

const { settings } = useAppSettings();
const t = computed(() => getAppStrings(settings.value.locale));

const props = defineProps<{
  disabled: boolean;
}>();

// 仅用于界面预览（不会写入数据库）
const previewUrl = ref<string | null>(null);
// 记录用户选中的本地附件，用于发送时保存到 userData 目录
const selectedAttachment = ref<MessageAttachment | null>(null);
const unsupportedFileToastOpen = ref(false);
const clearPreview = () => {
  previewUrl.value = null;
  selectedAttachment.value = null;
};

const codeFilePattern =
  /\.(c|cc|cpp|h|hpp|py|js|ts|tsx|jsx|java|go|rs|cs|php|rb|swift|kt|vue|html|css|scss|less|json|yaml|yml|toml|sql|sh|bash|bat|ps1)$/i;

const attachmentIcon = computed(() => getAttachmentIcon(selectedAttachment.value));

const attachmentMetaText = computed(() =>
  getAttachmentMetaText(selectedAttachment.value),
);

const getFileName = (filePath: string) => {
  return filePath.split(/[\\/]/).pop() || filePath;
};

const getSelectedAttachment = (filePath: string): MessageAttachment | null => {
  const name = getFileName(filePath);

  if (/\.(png|jpe?g|gif|webp|bmp)$/i.test(filePath)) {
    return {
      kind: "image",
      path: filePath,
      name,
    };
  }

  if (/\.(pdf|docx?|txt|md|xml|rtf)$/i.test(filePath)) {
    return {
      kind: "document",
      path: filePath,
      name,
    };
  }

  if (codeFilePattern.test(filePath)) {
    return {
      kind: "code",
      path: filePath,
      name,
    };
  }

  return null;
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
  const attachment = getSelectedAttachment(filePath);

  const metadata = attachment
    ? await window.electronAPI.readFileMetadata(filePath)
    : null;
  selectedAttachment.value = attachment
    ? {
        ...attachment,
        name: metadata?.name ?? attachment.name,
        size: metadata?.size,
      }
    : null;

  if (attachment?.kind === "image") {
    // 仅用于预览，不存入数据库
    previewUrl.value = await window.electronAPI.readImageAsDataUrl(filePath);
  } else if (attachment?.kind === "document" || attachment?.kind === "code") {
    previewUrl.value = null;
  } else {
    previewUrl.value = null;
    unsupportedFileToastOpen.value = true;
  }
};

const emit = defineEmits<{
  sendMessage: [question: string, attachment?: MessageAttachment];
}>();
const inputValue = ref<string>("");
// 点击发送时：如选择了文件，则先保存到 userData/uploads，再把路径传给父组件
const onCreate = async () => {
  emit("sendMessage", inputValue.value, selectedAttachment.value ?? undefined); // 通过事件将输入的消息发送给父组件
  inputValue.value = ""; // 发送后清空输入框
  selectedAttachment.value = null;
  previewUrl.value = null; // 发送后清除预览
};

const onInputEnter = async (event: KeyboardEvent) => {
  if (event.isComposing || props.disabled) {
    return;
  }

  event.preventDefault();
  await onCreate();
};
</script>

<style scoped lang="less"></style>
