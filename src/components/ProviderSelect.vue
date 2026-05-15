<template>
  <div class="provider-select">
    <SelectRoot v-model="modelSelect">
      <!-- 选择触发器 -->
      <SelectTrigger
        class="inline-flex min-w-40 items-center justify-between rounded px-3.75 text-[13px] leading-none h-8.75 gap-1.25 bg-white text-grass11 shadow-[0_2px_10px] shadow-black/10 hover:bg-mauve3 focus:shadow-[0_0_0_2px] focus:shadow-black data-placeholder:text-green9 data-placeholder:text-gray-400 outline-none dark:bg-gray-800 dark:text-gray-100 dark:shadow-black/30 dark:hover:bg-gray-700"
      >
        <SelectValue :placeholder="t.selectModelPlaceholder" />
        <Icon icon="radix-icons:chevron-down" class="h-3.5 w-3.5" />
      </SelectTrigger>
      <!-- 选择菜单的内容 -->
      <SelectPortal>
        <SelectContent
          class="min-w-40 bg-white rounded shadow-[0px_10px_38px_-10px_rgba(22,23,24,0.35),0px_10px_20px_-15px_rgba(22,23,24,0.2)] will-change-[opacity,transform] data-[side=top]:animate-slideDownAndFade data-[side=right]:animate-slideLeftAndFade data-[side=bottom]:animate-slideUpAndFade data-[side=left]:animate-slideRightAndFade z-100 dark:bg-gray-800 dark:shadow-black/50"
        >
          <SelectViewport class="p-1.25">
            <div v-for="(item, idx) in items" :key="item.id">
              <SelectLabel
                class="flex items-center px-6.25 text-xs leading-6.25 text-mauve11 text-gray-400"
              >
                <img
                  :src="item.avatar"
                  :alt="item.name"
                  class="w-5 h-5 rounded-full mr-2"
                />
                {{ item.name }}
              </SelectLabel>
              <SelectGroup>
                <SelectItem
                  v-for="(model, index) in item.models"
                  class="text-[13px] leading-none text-grass11 rounded-[3px] flex items-center h-6.25 pr-8.75 pl-6.25 relative select-none data-disabled:text-mauve8 data-disabled:pointer-events-none data-highlighted:outline-none data-highlighted:bg-indigo-400 data-highlighted:text-white dark:text-gray-100"
                  :key="index"
                  :value="`${item.id}/${model}`"
                >
                  <SelectItemIndicator
                    class="absolute left-0 w-6.25 inline-flex items-center justify-center"
                  >
                    <Icon icon="radix-icons:check" />
                  </SelectItemIndicator>
                  <SelectItemText>{{ model }}</SelectItemText>
                </SelectItem>
              </SelectGroup>
              <SelectSeparator
                v-if="idx < items.length - 1"
                class="h-px bg-gray-300 m-1.25 dark:bg-gray-600"
              />
            </div>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
  </div>
</template>

<script setup lang="ts">
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectRoot,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from "reka-ui";
import { Icon } from "@iconify/vue";
import { computed } from "vue";
import { ProviderProps } from "../type";
import { useAppSettings } from "../composables/useAppSettings";
import { getAppStrings } from "../locale/appStrings";

defineProps<{ items: ProviderProps[] }>();
const modelSelect = defineModel<string>();

const { settings } = useAppSettings();
const t = computed(() => getAppStrings(settings.value.locale));
</script>

<style scoped lang="less"></style>
