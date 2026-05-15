<template>
  <div class="settings-models">
    <AccordionRoot
      v-if="providers.length"
      type="single"
      collapsible
      class="space-y-2"
      :default-value="accordionDefaultValue"
      :unmount-on-hide="false"
    >
      <AccordionItem
        v-for="p in providers"
        :key="p.id"
        :value="String(p.id)"
        class="overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800/80"
      >
        <AccordionHeader as="h3" class="m-0">
          <AccordionTrigger
            class="group flex w-full items-center gap-3 px-3 py-2.5 text-left outline-none hover:bg-gray-50 dark:hover:bg-gray-700/60"
          >
            <img
              :src="p.avatar"
              :alt="p.title"
              class="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-gray-200 dark:ring-gray-600"
            />
            <div class="min-w-0 flex-1">
              <div class="font-medium text-gray-900 dark:text-gray-100">
                {{ p.title }}
              </div>
              <div
                v-if="p.desc"
                class="truncate text-xs text-gray-500 dark:text-gray-400"
              >
                {{ p.desc }}
              </div>
            </div>
            <Icon
              icon="radix-icons:chevron-down"
              class="h-4 w-4 shrink-0 text-gray-500 transition-transform duration-200 group-data-[state=open]:rotate-180"
            />
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionContent
          class="overflow-hidden border-t border-gray-100 dark:border-gray-700"
        >
          <div class="space-y-3 px-3 py-3">
            <div
              v-for="row in providerFieldRows(p)"
              :key="`${p.id}-${row.left}`"
              class="grid grid-cols-[7rem_1fr] items-center gap-x-3 gap-y-1"
            >
              <label
                class="text-sm text-gray-600 dark:text-gray-400"
                :for="configInputId(p.id, row.left)"
              >
                {{ configLabelText(row.left) }}
              </label>
              <input
                :id="configInputId(p.id, row.left)"
                v-model="providerForms[p.id][row.left]"
                :type="configInputType(row.left)"
                autocomplete="off"
                :placeholder="configPlaceholderText(row.left)"
                class="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                :class="inputFocusRingClass"
              />
              <label
                v-if="row.right"
                class="text-sm text-gray-600 dark:text-gray-400"
                :for="configInputId(p.id, row.right)"
              >
                {{ configLabelText(row.right) }}
              </label>
              <input
                v-if="row.right"
                :id="configInputId(p.id, row.right)"
                v-model="providerForms[p.id][row.right]"
                :type="configInputType(row.right)"
                :placeholder="configPlaceholderText(row.right)"
                class="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100"
                :class="inputFocusRingClass"
              />
              <div v-else></div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </AccordionRoot>

    <p
      v-else
      class="text-sm text-gray-500 dark:text-gray-400 py-2"
    >
      {{ t.modelsEmptyProviders }}
    </p>

    <div
      v-if="providers.length"
      class="mt-6 flex justify-end gap-2"
    >
      <Button plain @click="onCancel">
        {{ t.modelsCancel }}
      </Button>
      <Button @click="onSave">
        {{ t.modelsSave }}
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { computed, onMounted, reactive, watch } from "vue";
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from "reka-ui";
import type {
  AppAccentColor,
  ProviderCredentialsEntry,
  ProviderProps,
} from "../type";
import { useAppSettings } from "../composables/useAppSettings";
import { getAppStrings } from "../locale/appStrings";
import useProvidersStore from "../stores/providers";
import { openAiCompatibleDefaultBaseUrl } from "../providers/openAiCompatibleDefaultBaseUrl";
import { getProviderConfigItems } from "../providers/providerConfigs";
import Button from "./Button.vue";

const providersStore = useProvidersStore();
const { settings } = useAppSettings();

const t = computed(() => getAppStrings(settings.value.locale));

const providers = computed(() => providersStore.providersItems);

const accordionDefaultValue = computed(() =>
  providers.value.length ? String(providers.value[0].id) : "",
);

const providerForms = reactive<Record<number, Record<string, string>>>({});

function ensureFormRow(p: ProviderProps) {
  if (!providerForms[p.id]) {
    providerForms[p.id] = {};
  }
  const row = providerForms[p.id];
  for (const item of getProviderConfigItems(p.name)) {
    if (typeof row[item.key] !== "string") {
      row[item.key] = item.defaultValue ?? "";
    }
  }
}

async function loadCredentialsIntoForms() {
  const api = window.electronAPI;
  const list = providersStore.providersItems;
  if (!api?.readProviderCredentials) {
    for (const p of list) {
      ensureFormRow(p);
      const row = providerForms[p.id];
      for (const item of getProviderConfigItems(p.name)) {
        row[item.key] = item.defaultValue ?? "";
      }
    }
    return;
  }
  const { providers: credMap } = await api.readProviderCredentials();
  for (const p of list) {
    ensureFormRow(p);
    const row = providerForms[p.id];
    const entry = credMap[p.name] ?? [];
    const entryMap = new Map(entry.map((v) => [v.key, v.value]));
    for (const item of getProviderConfigItems(p.name)) {
      const fromSaved = entryMap.get(item.key);
      row[item.key] =
        typeof fromSaved === "string" && fromSaved.trim().length > 0
          ? fromSaved
          : (item.defaultValue ?? "");
    }
  }
}

watch(
  providers,
  async (list) => {
    for (const p of list) {
      ensureFormRow(p);
    }
    await loadCredentialsIntoForms();
  },
  { immediate: true },
);

const inputFocusByAccent: Record<AppAccentColor, string> = {
  yellow: "focus:border-yellow-500 focus:ring-yellow-500/35",
  indigo: "focus:border-indigo-500 focus:ring-indigo-500/35",
  green: "focus:border-green-600 focus:ring-green-600/35",
  blue: "focus:border-blue-500 focus:ring-blue-500/35",
};

const inputFocusRingClass = computed(
  () => inputFocusByAccent[settings.value.accentColor],
);

onMounted(async () => {
  await providersStore.fetchProviders();
});

async function onCancel() {
  await loadCredentialsIntoForms();
}

async function onSave() {
  const api = window.electronAPI;
  if (!api?.saveProviderCredentials) {
    return;
  }
  const partial: Record<string, ProviderCredentialsEntry> = {};
  for (const p of providersStore.providersItems) {
    ensureFormRow(p);
    const row = providerForms[p.id];
    partial[p.name] = getProviderConfigItems(p.name).map((item) => {
      let value = row[item.key] ?? "";
      if (item.key === "baseUrl" && !value.trim()) {
        value = openAiCompatibleDefaultBaseUrl(p.name) || item.defaultValue || "";
      }
      return {
        key: item.key,
        value,
      };
    });
  }
  await api.saveProviderCredentials(partial);
}

function configInputId(providerId: number, key: string): string {
  return `${key}-${providerId}`;
}

function configLabelText(key: string): string {
  if (key === "accessKey") {
    return t.value.modelsAccessKey;
  }
  if (key === "secretKey") {
    return t.value.modelsSecretKey;
  }
  if (key === "apiKey") {
    return t.value.modelsApiKey;
  }
  if (key === "baseUrl") {
    return t.value.modelsBaseUrl;
  }
  return key;
}

function configPlaceholderText(key: string): string {
  if (key === "accessKey") {
    return t.value.modelsAccessKeyPlaceholder;
  }
  if (key === "secretKey") {
    return t.value.modelsSecretKeyPlaceholder;
  }
  if (key === "apiKey") {
    return t.value.modelsApiKeyPlaceholder;
  }
  if (key === "baseUrl") {
    return t.value.modelsBaseUrlPlaceholder;
  }
  return "";
}

function configInputType(key: string): string {
  if (key === "secretKey" || key === "apiKey") {
    return "password";
  }
  if (key === "baseUrl") {
    return "url";
  }
  return "text";
}

function providerFieldRows(p: ProviderProps): Array<{ left: string; right?: string }> {
  const keys = getProviderConfigItems(p.name).map((item) => item.key);
  const rows: Array<{ left: string; right?: string }> = [];
  for (let i = 0; i < keys.length; i += 2) {
    rows.push({
      left: keys[i],
      right: keys[i + 1],
    });
  }
  return rows;
}
</script>
