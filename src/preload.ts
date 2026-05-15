// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
import { contextBridge, ipcRenderer } from "electron";
import type {
  createChatProps,
  ChatResponseCallback,
  AppSettings,
  ProviderCredentialsEntry,
  ProviderCredentialsPayload,
} from "./type";

// 通过 preload 暴露安全的 API 给渲染进程：
// 1) 业务消息走 send/on
// 2) 文件相关能力走 invoke（主进程处理，避免渲染进程直接访问本地文件系统）
contextBridge.exposeInMainWorld("electronAPI", {
  startChat: (data: createChatProps) => ipcRenderer.send("start-chat", data),
  chatResponse: (callback: ChatResponseCallback) =>
    ipcRenderer.on("chat-response", (_event, data) => callback(data)),
  // 打开系统文件选择对话框，返回本地路径
  openFileDialog: () => ipcRenderer.invoke("open-file-dialog"),
  // 复制文件到 userData/uploads，返回持久化路径
  saveFileToUserData: (sourcePath: string) =>
    ipcRenderer.invoke("save-file-to-user-data", sourcePath),
  // 读取本地图片生成 data URL，供渲染进程预览
  readImageAsDataUrl: (filePath: string) =>
    ipcRenderer.invoke("read-image-data-url", filePath),
  // 读取本地文件元信息，供附件预览卡片展示
  readFileMetadata: (filePath: string) =>
    ipcRenderer.invoke("read-file-metadata", filePath),
  readAppSettings: () => ipcRenderer.invoke("read-app-settings"),
  saveAppSettings: (partial: Partial<AppSettings>) =>
    ipcRenderer.invoke("save-app-settings", partial),
  readProviderCredentials: () =>
    ipcRenderer.invoke("read-provider-credentials") as Promise<ProviderCredentialsPayload>,
  saveProviderCredentials: (
    partial: Record<string, ProviderCredentialsEntry>,
  ) =>
    ipcRenderer.invoke(
      "save-provider-credentials",
      partial,
    ) as Promise<ProviderCredentialsPayload>,
  showConversationContextMenu: (conversationId: number) =>
    ipcRenderer.send("show-conversation-context-menu", conversationId),
  onConversationDeleteRequest: (callback: (conversationId: number) => void) =>
    ipcRenderer.on("conversation-delete-request", (_event, id) => callback(id)),
  onMenuNewChat: (callback: () => void) =>
    ipcRenderer.on("menu-new-chat", () => callback()),
  onMenuOpenSettings: (callback: () => void) =>
    ipcRenderer.on("menu-open-settings", () => callback()),
});
