<template>
  <div class="message-list">
    <div v-for="message in messages" :key="message.id" class="mb-4">
      <div class=" text-sm text-gray-500 mb-1 flex" :class="{ 'justify-end': message.type === 'question' }">
        {{ message.createdAt }}
      </div>
      <div class="flex" :class="{ 'justify-end': message.type === 'question' }">
        <div
          v-if="message.type === 'question'"
          class="message-question bg-indigo-400 text-white p-3 rounded-md"
        >
          {{ message.content }}
        </div>
        <div
          v-else
          class="message-answer"
          :class="{ 'bg-gray-200 text-gray-800 p-3 rounded-md': message.status !== 'loading' }"
        >
          <template v-if="message.status === 'loading'">
            <Icon icon="line-md:loading-alt-loop" width="24" height="24"></Icon>
          </template>
          <template v-else>
            {{ message.content }}
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from "@iconify/vue";
import type { MessageProps } from "../type";

defineProps<{
  messages: MessageProps[];
}>();
</script>
