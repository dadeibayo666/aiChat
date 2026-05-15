import { ref, watch } from "vue";
import type { AppSettings, AppThemeMode } from "../type";
import { DEFAULT_APP_SETTINGS } from "../tools";

const settings = ref<AppSettings>({ ...DEFAULT_APP_SETTINGS });
const loaded = ref(false);

let mediaQuery: MediaQueryList | null = null;

/** 根据 themeMode 判断是否为暗色主题 */
function effectiveIsDark(mode: AppThemeMode): boolean {
  if (mode === "dark") {
    return true;
  }
  if (mode === "light") {
    return false;
  }
  // 如果 themeMode 是 system，则根据系统配色变化
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

// 系统配色变化时触发
function onOsThemeChange() {
  if (settings.value.themeMode === "system") {
    // toggle：第二个参数为 true 就添加 dark，为 false 就移除 dark
    document.documentElement.classList.toggle(
      "dark",
      effectiveIsDark("system"),
    );
  }
}

// 移除系统配色变化监听
// 负责在不需要「跟系统走」时，关掉系统主题变化监听，防止多余更新和重复监听
function unbindSystemThemeListener() {
  // 如果之前用 matchMedia(...) 注册过监听时，mediaQuery 非空，需要清理
  if (mediaQuery) {
    mediaQuery.removeEventListener("change", onOsThemeChange);
    mediaQuery = null;
  }
}

// 负责在需要「跟系统走」时，注册系统主题变化监听
function bindSystemThemeListener() {
  unbindSystemThemeListener();
  if (settings.value.themeMode !== "system") {
    return;
  }
  mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  mediaQuery.addEventListener("change", onOsThemeChange);
}

/** 根据 themeMode 切换 <html> 的 .dark，并在「跟随系统」时监听系统配色变化 */
function applyAppearance() {
  document.documentElement.classList.toggle(
    "dark",
    effectiveIsDark(settings.value.themeMode),
  );
  bindSystemThemeListener();
}

function applyFontSize(px: number) {
  document.documentElement.style.fontSize = `${px}px`;
}

watch(
  () => settings.value.themeMode,
  () => {
    applyAppearance();
  },
);

export function useAppSettings() {
  async function load() {
    const api = window.electronAPI;
    if (!api?.readAppSettings) {
      applyFontSize(settings.value.fontSize);
      applyAppearance();
      loaded.value = true;
      return;
    }
    const s = await api.readAppSettings();
    settings.value = s;
    applyFontSize(s.fontSize);
    applyAppearance();
    loaded.value = true;
  }

  async function save(partial: Partial<AppSettings>) {
    const api = window.electronAPI;
    if (!api?.saveAppSettings) {
      settings.value = { ...settings.value, ...partial };
      if (partial.fontSize != null) {
        applyFontSize(settings.value.fontSize);
      }
      applyAppearance();
      return;
    }
    const next = await api.saveAppSettings(partial);
    settings.value = next;
    applyFontSize(next.fontSize);
    applyAppearance();
  }

  return { settings, loaded, load, save };
}
