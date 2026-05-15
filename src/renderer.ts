/**
 * This file will automatically be loaded by vite and run in the "renderer" context.
 * To learn more about the differences between the "main" and the "renderer" context in
 * Electron, visit:
 *
 * https://electronjs.org/docs/tutorial/process-model
 *
 * By default, Node.js integration in this file is disabled. When enabling Node.js integration
 * in a renderer process, please be aware of potential security implications. You can read
 * more about security risks here:
 *
 * https://electronjs.org/docs/tutorial/security
 *
 * To enable Node.js integration in this file, open up `main.ts` and enable the `nodeIntegration`
 * flag:
 *
 * ```
 *  // Create the browser window.
 *  mainWindow = new BrowserWindow({
 *    width: 800,
 *    height: 600,
 *    webPreferences: {
 *      nodeIntegration: true
 *    }
 *  });
 * ```
 */
import { createApp } from "vue";
import { createRouter, createMemoryHistory } from "vue-router";
import { createPinia } from "pinia";
import 'highlight.js/styles/atom-one-light.css';
import App from "./App.vue";
import './index.css';

import useConversationStore from "./stores/conversation";
import Conversation from "./components/Conversation.vue";
import Home from "./components/Home.vue";
import Settings from "./components/Settings.vue";

// 对话框为动态路由，路径中包含对话 ID 参数
const routes = [
  { path: "/", component: Home },
  { path: "/conversation/:id", component: Conversation },
  { path: "/settings", component: Settings }
];

const router = createRouter({
  history: createMemoryHistory(),
  routes
});

// 路由导航守卫：在每次路由变化时执行
router.beforeEach((to) => {
  // 如果目标路由不是对话框页面
  if (!to.path.startsWith("/conversation/")) {
    // 获取当前选中的对话 ID
    const conversationStore = useConversationStore(); // 这里不能直接在外面获取 conversationStore，因为它依赖于 router，需要在路由守卫内部获取
    conversationStore.selectedId = -1; // 重置 selectedId，表示没有选中任何对话
  }
})

const pinia = createPinia();

createApp(App).use(router).use(pinia).mount("#app");

// 菜单事件对接：先只做路由跳转，业务逻辑后续再补
window.electronAPI.onMenuNewChat(() => {
  void router.push("/");
});

window.electronAPI.onMenuOpenSettings(() => {
  void router.push("/settings");
});