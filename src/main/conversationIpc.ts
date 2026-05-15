import { BrowserWindow, ipcMain, Menu } from "electron";
import type { AppSettings, ChatResponseData, createChatProps } from "../type";
import {
  createProvider,
  validateChatProviderCredentials,
} from "../providers/createProvider";
import { readProviderCredentialsFile } from "./providerCredentialsFile";

type RegisterConversationIpcOptions = {
  getLocale: () => AppSettings["locale"];
};

export function registerConversationIpc({
  getLocale,
}: RegisterConversationIpcOptions) {
  // 会话列表右键菜单（仅主进程弹菜单；删除动作回传渲染进程处理）
  ipcMain.on("show-conversation-context-menu", (event, conversationId: number) => {
    const targetWindow = BrowserWindow.fromWebContents(event.sender);
    if (!targetWindow) {
      return;
    }
    const deleteLabel =
      getLocale() === "en" ? "Delete Conversation" : "删除对话";
    const menu = Menu.buildFromTemplate([
      {
        label: deleteLabel,
        click: () => {
          targetWindow.webContents.send(
            "conversation-delete-request",
            conversationId,
          );
        },
      },
    ]);
    menu.popup({ window: targetWindow });
  });

  // 监听注册在应用级的事件；targetWindow 用来在异步聊天结束后，把流式/错误结果准确发回发起 IPC 的那一个浏览器窗口
  ipcMain.on("start-chat", async (event, data: createChatProps) => {
    const targetWindow = BrowserWindow.fromWebContents(event.sender);
    if (!targetWindow) {
      return;
    }
    const { messages, providerName, selectedModel, messageId } = data;
    try {
      const { providers } = await readProviderCredentialsFile();
      const persisted = providers[providerName] ?? null;
      const credentialError = validateChatProviderCredentials(
        providerName,
        persisted,
      );
      if (credentialError) {
        const content: ChatResponseData = {
          messageId,
          data: {
            is_end: true,
            result: `[错误] ${credentialError}`,
            is_error: true,
          },
        };
        targetWindow.webContents.send("chat-response", content);
        return;
      }

      const provider = createProvider(providerName, persisted);
      const stream = await provider.chat(messages, selectedModel);
      for await (const chunk of stream) {
        if (!chunk.is_end && !chunk.result) {
          continue;
        }
        const content: ChatResponseData = {
          messageId,
          data: chunk,
        };
        targetWindow.webContents.send("chat-response", content);
      }
    } catch (err) {
      console.error("start-chat error:", err);
      const content: ChatResponseData = {
        messageId,
        data: {
          is_end: true,
          result:
            err instanceof Error
              ? `[错误] ${err.message}`
              : "[错误] 请求失败",
          is_error: true,
        },
      };
      targetWindow.webContents.send("chat-response", content);
    }
  });
}
