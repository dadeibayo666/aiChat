<template>
  <div class="message-list" ref="_ref">
    <div v-for="message in messages" :key="message.id" class="mb-4">
      <div
        class="text-sm text-gray-500 mb-1 flex dark:text-gray-400"
        :class="{ 'justify-end': message.type === 'question' }"
      >
        {{ dayjs(message.createdAt).format("YYYY-MM-DD HH:mm") }}
      </div>
      <div
        v-if="message.type === 'question' && message.attachment"
        class="mb-2 flex justify-end"
      >
        <div
          class="flex max-w-xs items-center gap-3 rounded-2xl border border-gray-200 bg-white px-2 py-2 text-gray-900 shadow-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
        >
          <img
            v-if="message.attachment.kind === 'image'"
            :src="toSafeFileUrl(message.attachment.path)"
            alt="image"
            class="h-8 w-8 rounded-md object-cover"
          />
          <div
            v-else
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-red-500 text-white"
          >
            <Icon :icon="getAttachmentIcon(message)" width="26" height="26" />
          </div>
          <div class="min-w-0 text-left">
            <div class="truncate text-sm font-medium">
              {{ getAttachmentName(message) }}
            </div>
            <div class="mt-0.5 text-xs uppercase text-gray-500 dark:text-gray-400">
              {{ getAttachmentMetaText(message) }}
            </div>
          </div>
        </div>
      </div>
      <div class="flex" :class="{ 'justify-end': message.type === 'question' }">
      <div
        v-if="message.type === 'question'"
        class="message-question p-2 rounded-md text-white"
        :class="questionBubbleClass"
      >
          {{ message.content }}
        </div>
        <div
          v-else
          class="message-answer"
          :class="{
            'bg-white text-gray-800 p-3 rounded-md dark:bg-gray-800 dark:text-gray-100':
    message.status !== 'loading' && message.status !== 'error',
            'bg-red-700 text-white p-3 rounded-md dark:bg-red-800 dark:text-white': message.status === 'error',
          }"
        >
          <template v-if="message.status === 'loading'">
            <Icon icon="line-md:loading-alt-loop" width="24" height="24"></Icon>
          </template>
          <template v-if="message.status === 'error'">
            {{ message.content }}
          </template>
          <div
            v-else
            class="prose prose-neutral prose-headings:my-2 prose-p:my-0 prose-li:my-0 prose-ul:my-1 prose-pre:p-0 prose-code:before:content-none prose-code:after:content-none dark:prose-invert max-w-none"
          >
            <VueMarkdown
              :source="message.content"
              :plugins="plugins"
            ></VueMarkdown>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, ref } from "vue";
import { Icon } from "@iconify/vue";
import dayjs from "dayjs";
import VueMarkdown from "vue-markdown-render";
import markdownItHighlightjs from "markdown-it-highlightjs";
import type { AppAccentColor, MessageProps } from "../type";
import { appAccentColorKey } from "../injectionKeys";
import {
  getAttachmentIcon as getAttachmentDisplayIcon,
  getAttachmentMetaText as getAttachmentDisplayMetaText,
  getAttachmentName as getAttachmentDisplayName,
} from "../utils/attachmentDisplay";

const plugins = [markdownItHighlightjs];

const _ref = ref<HTMLDivElement>();

defineExpose({
  ref: _ref,
});

defineProps<{
  messages: MessageProps[];
}>();

const fallbackAccent = computed(() => "indigo" as AppAccentColor);
const accentRef = inject(appAccentColorKey, fallbackAccent);
const questionBubbleClass = computed(() => {
  const map: Record<AppAccentColor, string> = {
    yellow: "bg-yellow-400",
    indigo: "bg-indigo-400",
    green: "bg-green-600",
    blue: "bg-blue-400",
  };
  return map[accentRef.value];
});

const toSafeFileUrl = (filePath: string) => {
  // Windows 路径是 "C:\Users\..."，需要转换为 URL 的 "/C:/Users/..." 形式，
  // 这样盘符不会被解析成 host，主进程才能正确还原绝对路径。
  const normalized = filePath.replace(/\\/g, "/");
  const pathPart = normalized.startsWith("/") ? normalized : `/${normalized}`;
  return `safe-file://${encodeURI(pathPart)}`;
};

const getAttachmentName = (message: MessageProps) => {
  return getAttachmentDisplayName(message.attachment);
};

const getAttachmentMetaText = (message: MessageProps) => {
  return getAttachmentDisplayMetaText(message.attachment);
};

const getAttachmentIcon = (message: MessageProps) => {
  return getAttachmentDisplayIcon(message.attachment);
};
</script>
