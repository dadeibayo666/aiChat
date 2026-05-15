import { app, dialog, ipcMain } from "electron";
import path from "node:path";
import fs from "node:fs/promises";

export function registerFileIpc() {
  // 打开系统文件选择对话框（主进程原生能力，避免渲染进程被阻塞）
  ipcMain.handle("open-file-dialog", async () => {
    const imageExtensions = ["png", "jpg", "jpeg", "gif", "webp", "bmp"];
    const documentExtensions = ["pdf", "doc", "docx", "txt", "md", "xml", "rtf"];
    const codeExtensions = [
      "c",
      "cc",
      "cpp",
      "h",
      "hpp",
      "py",
      "js",
      "ts",
      "tsx",
      "jsx",
      "java",
      "go",
      "rs",
      "cs",
      "php",
      "rb",
      "swift",
      "kt",
      "vue",
      "html",
      "css",
      "scss",
      "less",
      "json",
      "yaml",
      "yml",
      "toml",
      "sql",
      "sh",
      "bash",
      "bat",
      "ps1",
    ];
    const result = await dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [
        {
          name: "自定义文件",
          extensions: [
            ...imageExtensions,
            ...documentExtensions,
            ...codeExtensions,
          ],
        },
        { name: "All Files", extensions: ["*"] },
      ],
    });

    if (result.canceled) {
      return [];
    }

    return result.filePaths;
  });

  // 将用户选择的文件复制到 app 的 userData/uploads 目录，方便持久化存储
  ipcMain.handle("save-file-to-user-data", async (_event, sourcePath: string) => {
    const uploadsDir = path.join(app.getPath("userData"), "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    const ext = path.extname(sourcePath);
    const baseName = path.basename(sourcePath, ext);
    const uniqueName = `${baseName}-${Date.now()}${ext}`;
    const targetPath = path.join(uploadsDir, uniqueName);

    await fs.copyFile(sourcePath, targetPath);
    return targetPath;
  });

  // 读取本地图片并转换为 data URL，用于渲染进程预览（避免 file:// 资源被拦截）
  ipcMain.handle("read-image-data-url", async (_event, filePath: string) => {
    const ext = path.extname(filePath).toLowerCase();
    const mimeMap: Record<string, string> = {
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".gif": "image/gif",
      ".webp": "image/webp",
      ".bmp": "image/bmp",
    };
    const mimeType = mimeMap[ext] || "application/octet-stream";
    const buffer = await fs.readFile(filePath);
    return `data:${mimeType};base64,${buffer.toString("base64")}`;
  });

  // 读取本地文件元信息，用于渲染进程展示附件预览卡片
  ipcMain.handle("read-file-metadata", async (_event, filePath: string) => {
    const stats = await fs.stat(filePath);
    const ext = path.extname(filePath).replace(".", "").toUpperCase();
    return {
      name: path.basename(filePath),
      ext,
      size: stats.size,
    };
  });
}
