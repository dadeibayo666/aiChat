<template>
  <div class="settings max-w-lg p-8">
    <h2 class="text-xl font-semibold text-gray-800 mb-4 dark:text-gray-100">
      {{ t.settingsTitle }}
    </h2>

    <TabsRoot
      default-value="general"
      class="w-full max-w-lg"
      :unmount-on-hide="false"
    >
      <TabsList
        class="flex gap-8 border-b border-gray-200 dark:border-gray-600 mb-6"
        aria-label="settings-tabs"
      >
        <TabsTrigger
          value="general"
          class="group relative pb-2 -mb-px text-sm border-b-2 border-transparent text-gray-500 outline-none transition-colors hover:text-gray-700 data-[state=active]:font-medium data-[state=active]:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 dark:data-[state=active]:text-gray-100"
          :class="tabTriggerAccentBorderClass"
        >
          {{ t.settingsTabGeneral }}
        </TabsTrigger>
        <TabsTrigger
          value="models"
          class="group relative pb-2 -mb-px text-sm border-b-2 border-transparent text-gray-500 outline-none transition-colors hover:text-gray-700 data-[state=active]:font-medium data-[state=active]:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 dark:data-[state=active]:text-gray-100"
          :class="tabTriggerAccentBorderClass"
        >
          {{ t.settingsTabModels }}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="general" class="outline-none">
        <SettingsGeneral />
      </TabsContent>

      <TabsContent value="models" class="outline-none">
        <SettingsModels />
      </TabsContent>
    </TabsRoot>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from "reka-ui";
import type { AppAccentColor } from "../type";
import { useAppSettings } from "../composables/useAppSettings";
import { getAppStrings } from "../locale/appStrings";
import SettingsGeneral from "./SettingsGeneral.vue";
import SettingsModels from "./SettingsModels.vue";

const { settings, loaded, load } = useAppSettings();

const t = computed(() => getAppStrings(settings.value.locale));

/** 顶部「通用 / 模型」标签激活态下划线，与当前按钮主题色一致 */
const tabAccentActiveBorder: Record<AppAccentColor, string> = {
  yellow:
    "data-[state=active]:border-yellow-500 dark:data-[state=active]:border-yellow-400",
  indigo:
    "data-[state=active]:border-indigo-500 dark:data-[state=active]:border-indigo-400",
  green:
    "data-[state=active]:border-green-600 dark:data-[state=active]:border-green-500",
  blue:
    "data-[state=active]:border-blue-500 dark:data-[state=active]:border-blue-400",
};
const tabTriggerAccentBorderClass = computed(
  () => tabAccentActiveBorder[settings.value.accentColor],
);

onMounted(async () => {
  if (!loaded.value) {
    await load();
  }
});
</script>
