import { ipcMain } from "electron";
import type { ProviderCredentialsEntry } from "../type";
import {
  mergeProviderCredentials,
  readProviderCredentialsFile,
} from "./providerCredentialsFile";

export function registerProviderCredentialsIpc() {
  /** 主进程：读取凭证文件 */
  ipcMain.handle("read-provider-credentials", async () => {
    return readProviderCredentialsFile();
  });

  /** 主进程：保存凭证文件 */
  ipcMain.handle(
    "save-provider-credentials",
    async (
      _event,
      partial: Record<string, ProviderCredentialsEntry>,
    ) => {
      const next = await mergeProviderCredentials(
        partial && typeof partial === "object" ? partial : {},
      );
      return next;
    },
  );
}
