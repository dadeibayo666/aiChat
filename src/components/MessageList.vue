<template>
  <div class="message-list" ref="_ref">
    <div v-for="message in messages" :key="message.id" class="mb-4">
      <div
        class="text-sm text-gray-500 mb-1 flex"
        :class="{ 'justify-end': message.type === 'question' }"
      >
        {{ dayjs(message.createdAt).format("YYYY-MM-DD HH:mm") }}
      </div>
      <div class="flex" :class="{ 'justify-end': message.type === 'question' }">
        <div
          v-if="message.type === 'question'"
          class="message-question bg-indigo-400 text-white p-2 rounded-md"
        >
          <img
            v-if="message.imagePath"
            :src="toSafeFileUrl(message.imagePath)"
            alt="image"
            class="mb-2 rounded-md h-7 w-7 object-cover block"
          />
          {{ message.content }}
        </div>
        <div
          v-else
          class="message-answer"
          :class="{
            'bg-gray-100 text-gray-800 p-3 rounded-md':
              message.status !== 'loading',
          }"
        >
          <template v-if="message.status === 'loading'">
            <Icon icon="line-md:loading-alt-loop" width="24" height="24"></Icon>
          </template>
          <div
            v-else
            class="prose prose-neutral prose-headings:my-2 prose-p:my-0 prose-li:my-0 prose-ul:my-1 prose-pre:p-0"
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
import { ref } from "vue";
import { Icon } from "@iconify/vue";
import dayjs from "dayjs";
import VueMarkdown from "vue-markdown-render";
import markdownItHighlightjs from "markdown-it-highlightjs";
import type { MessageProps } from "../type";

// 对于vuemarkdown的插件管理
const plugins = [markdownItHighlightjs];

// 定义组件的ref 暴露其DOM节点
const _ref = ref<HTMLDivElement>();

defineExpose({
  ref: _ref,
});

defineProps<{
  messages: MessageProps[];
}>();

const toSafeFileUrl = (filePath: string) => {
  // Windows 路径是 "C:\Users\..."，需要转换为 URL 的 "/C:/Users/..." 形式，
  // 这样盘符不会被解析成 host，主进程才能正确还原绝对路径。
  const normalized = filePath.replace(/\\/g, "/");
  const pathPart = normalized.startsWith("/") ? normalized : `/${normalized}`;
  return `safe-file://${encodeURI(pathPart)}`;
};
</script>
