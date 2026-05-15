<template>
  <div class="toast">
    <ToastProvider>
      <ToastRoot
        v-model:open="open"
        class="bg-white rounded-md shadow-[hsl(206_22%_7%/35%)_0px_10px_38px_-10px,hsl(206_22%_7%/20%)_0px_10px_20px_-15px] p-3.75 grid [grid-template-areas:'title_action'_'description_action'] grid-cols-[auto_max-content] gap-x-3.75 items-center data-[state=open]:animate-slideIn data-[state=closed]:animate-hide data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-[transform_200ms_ease-out] data-[swipe=end]:animate-swipeOut"
      >
        <ToastTitle
          class="[grid-area:title] mb-1.25 font-medium text-slate12 text-[15px]"
        >
          {{ title }}
        </ToastTitle>
        <ToastDescription as-child>
          <span
            class="[grid-area:description] m-0 text-slate11 text-[13px] leading-[1.3]"
          >
            {{ description }}
          </span>
        </ToastDescription>
        <ToastAction class="[grid-area:action]" as-child :alt-text="actionText">
          <button
            class="inline-flex items-center justify-center rounded font-medium text-xs px-2.5 leading-6.25 h-6.25 bg-indigo-400 text-white shadow-[inset_0_0_0_1px] shadow-green7 hover:shadow-[inset_0_0_0_1px] hover:shadow-green8 focus:shadow-[0_0_0_2px] focus:shadow-green8"
          >
            {{ actionText }}
          </button>
        </ToastAction>
      </ToastRoot>
      <ToastViewport
        class="[--viewport-padding:25px] fixed bottom-0 right-0 flex flex-col p-(--viewport-padding) gap-2.5 w-97.5 max-w-[100vw] m-0 list-none z-2147483647 outline-none"
      />
    </ToastProvider>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import {
  ToastAction,
  ToastDescription,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
} from "reka-ui";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    description?: string;
    actionText?: string;
  }>(),
  {
    title: "提示💡",
    description: "不支持上传该文件类型",
    actionText: "关闭",
  },
);
const emit = defineEmits<{
  (e: "update:open", v: boolean): void;
}>();

// Use a local writable ref so v-model on ToastRoot can modify it.
// Keep it in sync with the incoming prop and emit updates so parent can react.
const open = ref<boolean>(props.open);

watch(
  () => props.open,
  (v) => {
    open.value = v;
  },
);

watch(open, (v) => {
  emit("update:open", v);
});
</script>
