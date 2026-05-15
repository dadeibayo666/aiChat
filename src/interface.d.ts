import type {
  createChatProps,
  ChatResponseCallback,
  AppSettings,
  ProviderCredentialsEntry,
  ProviderCredentialsPayload,
} from "./type";

export interface IElectronAPI {
  startChat: (data: createChatProps) => void;
  chatResponse: (callback: ChatResponseCallback) => any;
  openFileDialog: () => Promise<string[]>;
  saveFileToUserData: (sourcePath: string) => Promise<string>;
  readImageAsDataUrl: (filePath: string) => Promise<string>;
  readFileMetadata: (filePath: string) => Promise<{
    name: string;
    ext: string;
    size: number;
  }>;
  readAppSettings: () => Promise<AppSettings>;
  saveAppSettings: (partial: Partial<AppSettings>) => Promise<AppSettings>;
  readProviderCredentials: () => Promise<ProviderCredentialsPayload>;
  saveProviderCredentials: (
    partial: Record<string, ProviderCredentialsEntry>,
  ) => Promise<ProviderCredentialsPayload>;
  showConversationContextMenu: (conversationId: number) => void;
  onConversationDeleteRequest: (callback: (conversationId: number) => void) => any;
  onMenuNewChat: (callback: () => void) => any;
  onMenuOpenSettings: (callback: () => void) => any;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
