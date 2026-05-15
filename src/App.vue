<template>
  <div
    class="h-screen flex items-stretch overflow-hidden bg-gray-100 text-gray-900 dark:bg-gray-950 dark:text-gray-100"
  >
    <div
      class="w-72 bg-gray-200 border-r border-gray-300 flex flex-col min-h-0 dark:bg-gray-900 dark:border-gray-700"
    >
      <div class="flex-1 overflow-y-auto min-h-0">
        <ConversationList
          :items="conversations"
        />
      </div>
      <div class="p-2 grid grid-cols-2 gap-2 mt-auto">
        <RouterLink to="/">
          <Button
            icon-name="radix-icons:chat-bubble"
          >
            <span class="leading-none">{{ t.newChat }}</span>
          </Button>
        </RouterLink>
        <RouterLink to="/settings">
          <Button
            icon-name="radix-icons:gear"
          >
            <span class="leading-none group-hover:text-white">{{ t.appSettings }}</span>
          </Button>
        </RouterLink>
      </div>
    </div>
    <div class="flex-1 min-h-0 overflow-auto bg-gray-100 dark:bg-gray-950">
      <RouterView />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, provide } from "vue";
import { RouterLink, RouterView } from "vue-router";
import ConversationList from "./components/ConversationList.vue";
import Button from "./components/Button.vue";
import { initProviders } from "./db";
import useConversationStore from "./stores/conversation";
import { useAppSettings } from "./composables/useAppSettings";
import { getAppStrings } from "./locale/appStrings";
import { appAccentColorKey } from "./injectionKeys";

const conversationStore = useConversationStore();
const conversations = computed(() => conversationStore.conversationItems);

const { settings, load } = useAppSettings();
const t = computed(() => getAppStrings(settings.value.locale));

// 提供全局主题色
provide(
  appAccentColorKey,
  computed(() =>
    settings.value.themeMode === "system"
      ? "indigo"
      : settings.value.accentColor,
  ),
);

onMounted(async () => {
  await load();
  await initProviders();
  await conversationStore.fetchConversations();
});
</script>
