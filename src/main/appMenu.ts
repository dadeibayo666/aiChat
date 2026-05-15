import {
  BrowserWindow,
  Menu,
  type MenuItemConstructorOptions,
} from "electron";
import type { AppLocale } from "../type";

export const MENU_NEW_CHAT_EVENT = "menu-new-chat";
export const MENU_OPEN_SETTINGS_EVENT = "menu-open-settings";

function emitToRenderer(window: BrowserWindow, channel: string) {
  if (!window.isDestroyed()) {
    window.webContents.send(channel);
    return;
  }
  const fallback = BrowserWindow.getAllWindows()[0];
  if (fallback && !fallback.isDestroyed()) {
    fallback.webContents.send(channel);
  }
}

/**
 * 应用菜单：
 * - 个性化项：新建对话、设置（仅发事件）
 * - 其余使用 Electron 默认角色菜单（Edit/View 等）
 */
export function setupApplicationMenu(
  mainWindow: BrowserWindow,
  locale: AppLocale = "zh",
) {
  const labels = locale === "en"
    ? {
        appGroup: "App",
        newChat: "New Chat",
        settings: "Settings",
        quit: "Quit",
        editGroup: "Edit",
        viewGroup: "View",
        windowGroup: "Window",
        undo: "Undo",
        redo: "Redo",
        cut: "Cut",
        copy: "Copy",
        paste: "Paste",
        selectAll: "Select All",
        reload: "Reload",
        forceReload: "Force Reload",
        toggleDevTools: "Toggle Developer Tools",
        resetZoom: "Actual Size",
        zoomIn: "Zoom In",
        zoomOut: "Zoom Out",
        toggleFullscreen: "Toggle Full Screen",
        minimize: "Minimize",
        close: "Close",
      }
    : {
        appGroup: "应用",
        newChat: "新建对话",
        settings: "设置",
        quit: "退出",
        editGroup: "编辑",
        viewGroup: "视图",
        windowGroup: "窗口",
        undo: "撤销",
        redo: "重做",
        cut: "剪切",
        copy: "复制",
        paste: "粘贴",
        selectAll: "全选",
        reload: "重新加载",
        forceReload: "强制重新加载",
        toggleDevTools: "切换开发者工具",
        resetZoom: "实际大小",
        zoomIn: "放大",
        zoomOut: "缩小",
        toggleFullscreen: "切换全屏",
        minimize: "最小化",
        close: "关闭",
      };

  const template: MenuItemConstructorOptions[] = [
    {
      label: labels.appGroup,
      submenu: [
        {
          label: labels.newChat,
          accelerator: "CmdOrCtrl+N",
          click: () => emitToRenderer(mainWindow, MENU_NEW_CHAT_EVENT),
        },
        {
          label: labels.settings,
          accelerator: "CmdOrCtrl+,",
          click: () => emitToRenderer(mainWindow, MENU_OPEN_SETTINGS_EVENT),
        },
        { type: "separator" },
        { label: labels.quit, role: "quit" },
      ],
    },
    {
      label: labels.editGroup,
      submenu: [
        { label: labels.undo, role: "undo" },
        { label: labels.redo, role: "redo" },
        { type: "separator" },
        { label: labels.cut, role: "cut" },
        { label: labels.copy, role: "copy" },
        { label: labels.paste, role: "paste" },
        { type: "separator" },
        { label: labels.selectAll, role: "selectAll" },
      ],
    },
    {
      label: labels.viewGroup,
      submenu: [
        { label: labels.reload, role: "reload" },
        { label: labels.forceReload, role: "forceReload" },
        { label: labels.toggleDevTools, role: "toggleDevTools" },
        { type: "separator" },
        { label: labels.resetZoom, role: "resetZoom" },
        { label: labels.zoomIn, role: "zoomIn" },
        { label: labels.zoomOut, role: "zoomOut" },
        { type: "separator" },
        { label: labels.toggleFullscreen, role: "togglefullscreen" },
      ],
    },
    {
      label: labels.windowGroup,
      submenu: [
        { label: labels.minimize, role: "minimize" },
        { label: labels.close, role: "close" },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}
