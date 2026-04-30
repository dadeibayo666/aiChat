<template>
  <div class="h-screen flex items-stretch overflow-hidden">
    <div
      class="w-72 bg-gray-200 border-r border-gray-300 flex flex-col min-h-0"
    >
      <div class="flex-1 overflow-y-auto min-h-0">
        <ConversationList
          :items="items"
        />
      </div>
      <div class="p-2 grid grid-cols-2 gap-2 mt-auto">
        <RouterLink to="/">
          <Button
            color="indigo"
            icon-name="radix-icons:chat-bubble"
          >
            <span class="leading-none">新建对话</span>
          </Button>
        </RouterLink>
        <RouterLink to="/settings">
          <Button
            color="indigo"
            icon-name="radix-icons:gear"
          >
            <span class="leading-none group-hover:text-white">应用设置</span>
          </Button>
        </RouterLink>
      </div>
    </div>
    <div class="flex-1 min-h-0 overflow-auto">
      <RouterView />
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterLink, RouterView } from "vue-router";
import ConversationList from "./components/ConversationList.vue";
import Button from "./components/Button.vue";
import { items } from "./testData";

</script>
