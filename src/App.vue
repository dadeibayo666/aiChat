<template>
  <div class="h-screen flex items-stretch overflow-hidden">
    <div
      class="w-72 bg-gray-200 border-r border-gray-300 flex flex-col min-h-0"
    >
      <div class="flex-1 overflow-y-auto min-h-0">
        <ConversationList
          :items="conversations"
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
import { computed, onMounted } from "vue";
import { RouterLink, RouterView } from "vue-router";
import ConversationList from "./components/ConversationList.vue";
import Button from "./components/Button.vue";
import { initProviders } from "./db";
import useConversationStore from "./stores/conversation";

// 声明一个响应式变量 conversations，用于取出数据库中的对话数据并在 ConversationList 组件中展示
const conversationStore = useConversationStore();
const conversations = computed(() => conversationStore.conversationItems);

// 使用db对本地存储的数据进行增删改查
onMounted( async () => {
  // 添加数据
  // const newProvider = await db.providers.add(providers[0])
  // console.log(newProvider)

  // 查询数据 需要转换为数组
  // const queryProvider = await db.providers.where({ id: 1 }).toArray()
  // console.log(queryProvider)

  // 更新数据
  // const updateProvider = await db.providers.update(1, { desc: 'Updated description' })
  // console.log(updateProvider)

  // 删除数据
  // await db.providers.delete(1)

  // 调用初始化函数，确保初始数据被添加到数据库中
  await initProviders();
  await conversationStore.fetchConversations();
})
</script>
