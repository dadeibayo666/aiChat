<template>
  <div class="settings-general space-y-8">
    <div class="block">
      <span class="block text-sm font-medium text-gray-600 mb-2 dark:text-gray-400">
        {{ t.themeLabel }}
      </span>
      <div
        class="flex gap-6 border-b border-gray-200 dark:border-gray-600"
        role="group"
        :aria-label="t.themeLabel"
      >
        <button
          v-for="opt in themeOptions"
          :key="opt.mode"
          type="button"
          role="radio"
          :aria-checked="settings.themeMode === opt.mode"
          class="pb-2 -mb-px text-sm border-b-2 transition-colors"
          :class="
            settings.themeMode === opt.mode
              ? ['font-medium text-gray-900 dark:text-gray-100', accentBorderClass]
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          "
          @click="setThemeMode(opt.mode)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <div class="block">
      <span class="block text-sm font-medium text-gray-600 mb-2 dark:text-gray-400">
        {{ t.accentLabel }}
      </span>
      <p
        v-if="accentPickerDisabled"
        class="text-xs text-gray-500 mb-2 dark:text-gray-400"
      >
        {{ t.accentLockedHint }}
      </p>
      <div
        class="flex flex-wrap gap-3"
        :class="accentPickerDisabled ? 'opacity-60' : ''"
      >
        <button
          v-for="sw in accentSwatches"
          :key="sw.color"
          type="button"
          :disabled="accentPickerDisabled"
          :aria-pressed="settings.accentColor === sw.color"
          class="size-9 rounded-full border-2 shadow-sm outline-none transition ring-offset-2 ring-offset-white dark:ring-offset-gray-900 focus-visible:ring-2 focus-visible:ring-gray-400 disabled:pointer-events-none disabled:cursor-not-allowed"
          :class="[
            sw.bg,
            sw.border,
            settings.accentColor === sw.color
              ? ['ring-2', sw.ring]
              : 'hover:opacity-90',
          ]"
          @click="setAccent(sw.color)"
        />
      </div>
    </div>

    <div class="block">
      <span class="block text-sm font-medium text-gray-600 mb-2 dark:text-gray-400">
        {{ t.languageLabel }}
      </span>
      <SelectRoot
        :model-value="settings.locale"
        @update:model-value="onLocaleSelect"
      >
        <SelectTrigger
          class="inline-flex w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-[13px] leading-none text-gray-900 shadow-sm outline-none hover:bg-gray-50 focus:ring-1 data-placeholder:text-gray-400 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
        >
          <SelectValue :placeholder="t.languageLabel">
            {{ selectedLocaleLabel }}
          </SelectValue>
          <Icon icon="radix-icons:chevron-down" class="h-3.5 w-3.5 shrink-0 text-gray-500" />
        </SelectTrigger>
        <SelectPortal>
          <SelectContent
            class="z-100 min-w-(--reka-select-trigger-width) overflow-hidden rounded-md border border-gray-200 bg-white shadow-md dark:border-gray-600 dark:bg-gray-800"
          >
            <SelectViewport class="p-1">
              <SelectItem
                value="zh"
                class="relative flex cursor-pointer select-none items-center rounded-sm py-2 pr-8 pl-6 text-[13px] text-gray-900 outline-none dark:text-gray-100"
                :class="selectItemHighlightClass"
              >
                <SelectItemIndicator
                  class="absolute left-0 inline-flex w-6 items-center justify-center"
                >
                  <Icon icon="radix-icons:check" class="h-3.5 w-3.5" />
                </SelectItemIndicator>
                <SelectItemText>{{ t.localeZh }}</SelectItemText>
              </SelectItem>
              <SelectItem
                value="en"
                class="relative flex cursor-pointer select-none items-center rounded-sm py-2 pr-8 pl-6 text-[13px] text-gray-900 outline-none dark:text-gray-100"
                :class="selectItemHighlightClass"
              >
                <SelectItemIndicator
                  class="absolute left-0 inline-flex w-6 items-center justify-center"
                >
                  <Icon icon="radix-icons:check" class="h-3.5 w-3.5" />
                </SelectItemIndicator>
                <SelectItemText>{{ t.localeEn }}</SelectItemText>
              </SelectItem>
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </SelectRoot>
    </div>

    <div class="block">
      <span class="block text-sm font-medium text-gray-600 mb-2 dark:text-gray-400">
        {{ t.fontSizeLabel }}: {{ settings.fontSize }}
      </span>
      <SliderRoot
        :model-value="[settings.fontSize]"
        class="relative flex w-full touch-none select-none items-center py-1"
        :min="12"
        :max="22"
        :step="1"
        @update:model-value="onSliderModelUpdate"
        @value-commit="onSliderValueCommit"
      >
        <SliderTrack
          class="relative h-2 w-full grow rounded-full bg-gray-200 dark:bg-gray-600"
        >
          <SliderRange :class="['absolute h-full rounded-full', sliderRangeClass]" />
        </SliderTrack>
        <SliderThumb
          :class="[
            'block size-5 cursor-grab rounded-full border-2 bg-white shadow focus:outline-none focus:ring-2 active:cursor-grabbing dark:bg-gray-800',
            sliderThumbClass,
          ]"
        />
      </SliderRoot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { computed } from "vue";
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from "reka-ui";
import type { AppAccentColor, AppLocale, AppThemeMode } from "../type";
import { useAppSettings } from "../composables/useAppSettings";
import { getAppStrings } from "../locale/appStrings";

const { settings, save } = useAppSettings();

const t = computed(() => getAppStrings(settings.value.locale));

const accentPickerDisabled = computed(
  () => settings.value.themeMode === "system",
);

const accentBorderByColor: Record<AppAccentColor, string> = {
  yellow: "border-yellow-500",
  indigo: "border-indigo-500",
  green: "border-green-600",
  blue: "border-blue-500",
};

const accentBorderClass = computed(
  () => accentBorderByColor[settings.value.accentColor],
);

const sliderRangeByAccent: Record<AppAccentColor, string> = {
  yellow: "bg-yellow-500",
  indigo: "bg-indigo-500",
  green: "bg-green-600",
  blue: "bg-blue-500",
};

const sliderThumbByAccent: Record<AppAccentColor, string> = {
  yellow: "border-yellow-600 focus:ring-yellow-400",
  indigo: "border-indigo-600 focus:ring-indigo-400",
  green: "border-green-700 focus:ring-green-400",
  blue: "border-blue-600 focus:ring-blue-400",
};

const sliderRangeClass = computed(
  () => sliderRangeByAccent[settings.value.accentColor],
);
const sliderThumbClass = computed(
  () => sliderThumbByAccent[settings.value.accentColor],
);

const selectItemHighlightByAccent: Record<AppAccentColor, string> = {
  yellow:
    "data-highlighted:bg-yellow-500 data-highlighted:text-white",
  indigo:
    "data-highlighted:bg-indigo-500 data-highlighted:text-white",
  green:
    "data-highlighted:bg-green-600 data-highlighted:text-white",
  blue:
    "data-highlighted:bg-blue-500 data-highlighted:text-white",
};
const selectItemHighlightClass = computed(
  () => selectItemHighlightByAccent[settings.value.accentColor],
);

const themeOptions = computed(() => [
  { mode: "dark" as const, label: t.value.themeDark },
  { mode: "light" as const, label: t.value.themeLight },
  { mode: "system" as const, label: t.value.themeSystem },
]);

const selectedLocaleLabel = computed(() =>
  settings.value.locale === "zh" ? t.value.localeZh : t.value.localeEn,
);

const accentSwatches: {
  color: AppAccentColor;
  bg: string;
  border: string;
  ring: string;
}[] = [
  {
    color: "yellow",
    bg: "bg-amber-200",
    border: "border-amber-400",
    ring: "ring-amber-400",
  },
  {
    color: "indigo",
    bg: "bg-indigo-200",
    border: "border-indigo-400",
    ring: "ring-indigo-500",
  },
  {
    color: "green",
    bg: "bg-green-200",
    border: "border-green-500",
    ring: "ring-green-500",
  },
  {
    color: "blue",
    bg: "bg-sky-200",
    border: "border-sky-400",
    ring: "ring-sky-500",
  },
];

async function setThemeMode(mode: AppThemeMode) {
  if (mode === "system") {
    await save({ themeMode: "system", accentColor: "indigo" });
  } else {
    await save({ themeMode: mode });
  }
}

async function setAccent(color: AppAccentColor) {
  if (settings.value.themeMode === "system") {
    return;
  }
  await save({ accentColor: color });
}

async function onLocaleSelect(value: string | undefined) {
  if (value !== "zh" && value !== "en") {
    return;
  }
  await save({ locale: value as AppLocale });
}

function onSliderModelUpdate(value: number[] | null | undefined) {
  const v = value?.[0];
  if (v === undefined || !Number.isFinite(v)) {
    return;
  }
  settings.value = { ...settings.value, fontSize: v };
  document.documentElement.style.fontSize = `${v}px`;
}

async function onSliderValueCommit(value: number[] | null | undefined) {
  const v = value?.[0];
  if (v === undefined || !Number.isFinite(v)) {
    return;
  }
  await save({ fontSize: v });
}
</script>
