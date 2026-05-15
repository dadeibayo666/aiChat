import { net, protocol } from "electron";
import path from "node:path";
import { pathToFileURL } from "node:url";

// 注册自定义协议为受信任来源，避免 file:// 被限制，同时允许在渲染进程中安全加载本地资源。
export function registerSafeFileSchemePrivileges() {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: "safe-file",
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        corsEnabled: true,
      },
    },
  ]);
}

export function registerSafeFileProtocolHandler() {
  // 自定义协议处理器：把 safe-file:// URL 还原为本地绝对路径并读取文件内容。
  protocol.handle("safe-file", async (request) => {
    try {
      const url = new URL(request.url);
      let pathname = decodeURIComponent(url.pathname);
      const host = decodeURIComponent(url.host);

      if (process.platform === "win32") {
        // Windows 下 URL 会把盘符当成 host（如 safe-file://c/Users/...）。
        if (host && /^[a-zA-Z]$/.test(host)) {
          pathname = `${host}:${pathname}`;
        }
        if (pathname.startsWith("/") && /^[a-zA-Z]:/.test(pathname.slice(1))) {
          pathname = pathname.slice(1);
        } else if (pathname.startsWith("/")) {
          pathname = pathname.slice(1);
        }
      }

      const filePath = path.normalize(pathname);
      return net.fetch(pathToFileURL(filePath).toString());
    } catch (error) {
      console.error("safe-file error:", error);
      return new Response("Not found", { status: 404 });
    }
  });
}
