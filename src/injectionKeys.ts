import type { ComputedRef, InjectionKey, Ref } from "vue";
import type { AppAccentColor } from "./type";

/** 全局主题色，供 Button、消息气泡等未显式传入 color 时使用 */
/** 用这个键 inject 时，推断出来的类型是「Ref 或 ComputedRef 包着的 AppAccentColor」，不用每次 inject 再手写断言 */
export const appAccentColorKey: InjectionKey<
  Ref<AppAccentColor> | ComputedRef<AppAccentColor>
> = Symbol("appAccentColor");
