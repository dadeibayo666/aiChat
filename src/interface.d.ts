import type { createChatProps, ChatResponseCallback } from "./type";

export interface IElectronAPI {
  startChat: (data: createChatProps) => void;
  chatResponse: (callback: ChatResponseCallback) => any;
  openFileDialog: () => Promise<string[]>;
  saveFileToUserData: (sourcePath: string) => Promise<string>;
  readImageAsDataUrl: (filePath: string) => Promise<string>;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
