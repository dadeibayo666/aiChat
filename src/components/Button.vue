<template>
  <div class="button">
    <button
      class="chat-button inline-flex items-center justify-center gap-2 rounded-md focus:outline-none focus:ring-2
        disabled:opacity-50 disabled:pointer-events-none"
      :class="[colorClasses, sizeClasses]"
      :disabled="disabled || loading"
    >
      <Icon v-if="iconNameClasses" :icon="iconNameClasses"></Icon>
      <slot></slot>
    </button>
  </div>
</template>

<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { computed } from "vue";
export type ButtonColor =
  | "green"
  | "indigo"
  | "blue"
  | "yellow";
export type ButtonSize = "small" | "large";

export interface ButtonProps {
  // 定义按钮组件的 props
  color?: ButtonColor;
  size?: ButtonSize;
  plain?: boolean;
  disabled?: boolean;
  loading?: boolean;
  iconName?: string;
}

defineOptions({
  name: "chatButton",
});

const props = withDefaults(defineProps<ButtonProps>(), {
  color: "indigo",
});

// type M = Record<'a'|'b', number> 等价于 { a: number; b: number }
// colorChoices 是一个对象 它的键必须是 ButtonColor 中列出的字符串（'green'|'indigo'|...） 对应的值可以是任意类型（any）
const colorChoices: Record<ButtonColor, any> = {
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

// 计算颜色类，根据 props.color 的值动态地返回对应的 Tailwind CSS 类
const colorClasses = computed(() => {
  if (props.plain) {
    return colorChoices[props.color].plain;
  } else {
    return colorChoices[props.color].default;
  }
});

// 计算大小类 根据 props.size 的值动态地返回对应的 Tailwind CSS 类
const sizeClasses = computed(() => {
  switch (props.size) {
    case "small":
      return "px-2 py-1 text-sm";
    case "large":
      return "px-6 py-3 text-lg";
    default:
      return "px-4 py-2"; // 默认大小
  }
})

// 处理当按钮中包含图标时的逻辑
// 如果原来的按钮包含图标 则当按钮处于加载状态时 仅显示一个加载图标
const iconNameClasses = computed(() => {
  if (props.loading) {
    return "line-md:loading-alt-loop";
  } else if (props.iconName) {
    return props.iconName;
  }
})
</script>
