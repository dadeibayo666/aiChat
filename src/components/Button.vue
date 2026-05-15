<template>
  <div class="button">
    <button
      class="chat-button inline-flex items-center justify-center gap-2 focus:outline-none focus:ring-2
        disabled:opacity-50 disabled:pointer-events-none"
      :class="[colorClasses, layoutClasses]"
      :disabled="disabled || loading"
    >
      <Icon
        v-if="iconNameClasses"
        :icon="iconNameClasses"
        :class="circle ? 'size-5 shrink-0' : undefined"
      ></Icon>
      <slot></slot>
    </button>
  </div>
</template>

<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { computed, inject, unref } from "vue";
import { appAccentColorKey } from "../injectionKeys";
import type { AppAccentColor } from "../type";

// 将任意值转换为 AppAccentColor 规范化
function normalizeAccent(v: unknown): AppAccentColor {
  if (v === "green" || v === "indigo" || v === "blue" || v === "yellow") {
    return v;
  }
  // 如果 v 不是上述值，则返回 indigo
  return "indigo";
}

export type ButtonColor = AppAccentColor;
export type ButtonSize = "small" | "large";

export interface ButtonProps {
  color?: ButtonColor;
  size?: ButtonSize;
  plain?: boolean;
  disabled?: boolean;
  loading?: boolean;
  iconName?: string;
  /** 圆形图标按钮（如发送），宽高固定，忽略默认 padding */
  circle?: boolean;
}

defineOptions({
  name: "chatButton",
});

const props = withDefaults(defineProps<ButtonProps>(), {
  circle: false,
});

// 注入全局主题色
const injectedAccent = inject(appAccentColorKey);
// 计算属性：resolvedColor 用于根据 props.color 或注入的主题色计算出最终的按钮颜色类
const resolvedColor = computed(() => {
  if (props.color != null) {
    return normalizeAccent(props.color);
  }
  // 有注入就用 unref 取出父级当前主题色；没有注入就用 undefined，再统一走 normalizeAccent 兜底
  // injectedAccent != null 判断有没有注入成功
  // unref：将 ComputedRef 或 Ref 转换为原始值
  // 注入成功 使用 unref 取出父级当前主题色；没有注入就用 undefined，再统一走 normalizeAccent 兜底
  const fromParent =
    injectedAccent != null ? unref(injectedAccent) : undefined;
  return normalizeAccent(fromParent);
});

const colorChoices: Record<ButtonColor, { plain: string; default: string }> = {
  green: {
    plain:
      "group g-slate-50 text-slate-700 border border-green-700 hover:shadow-sm hover:bg-green-700 hover:text-white transition-colors duration-150",
    default:
      "bg-green-600 text-white shadow-sm hover:bg-green-700 active:translate-y-0.5 transition-transform",
  },
  indigo: {
    plain:
      "group g-slate-50 text-slate-700 border border-indigo-400 hover:shadow-sm hover:bg-indigo-500 hover:text-white transition-colors duration-150",
    default:
      "bg-indigo-400 text-white shadow-sm hover:bg-indigo-500 active:translate-y-0.5 transition-transform",
  },
  blue: {
    plain:
      "group g-slate-50 text-slate-700 border border-blue-500 hover:shadow-sm hover:bg-blue-500 hover:text-white transition-colors duration-150",
    default:
      "bg-blue-400 text-white shadow-sm hover:bg-blue-500 active:translate-y-0.5 transition-transform",
  },
  yellow: {
    plain:
      "group g-slate-50 text-slate-700 border border-yellow-500 hover:shadow-sm hover:bg-yellow-500 hover:text-white transition-colors duration-150",
    default:
      "bg-yellow-400 text-white shadow-sm hover:bg-yellow-500 active:translate-y-0.5 transition-transform",
  },
};

const colorClasses = computed(() => {
  const c = resolvedColor.value;
  const entry = colorChoices[c];
  if (!entry) {
    return colorChoices.indigo[props.plain ? "plain" : "default"];
  }
  return props.plain ? entry.plain : entry.default;
});

const layoutClasses = computed(() => {
  if (props.circle) {
    return "rounded-full !p-0 w-9 h-8 min-w-9 shrink-0";
  }
  switch (props.size) {
    case "small":
      return "rounded-md px-2 py-1 text-sm";
    case "large":
      return "rounded-md px-6 py-3 text-lg";
    default:
      return "rounded-md px-4 py-2";
  }
});

const iconNameClasses = computed(() => {
  if (props.loading) {
    return "line-md:loading-alt-loop";
  }
  if (props.iconName) {
    return props.iconName;
  }
  return undefined;
});
</script>
