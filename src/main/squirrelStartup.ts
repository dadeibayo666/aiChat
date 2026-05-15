import { app } from "electron";
import { spawn } from "node:child_process";
import path from "node:path";

function runSquirrelCommand(args: string[], done: () => void) {
  const updateExe = path.resolve(path.dirname(process.execPath), "..", "Update.exe");
  spawn(updateExe, args, { detached: true }).on("close", done);
}

// 内置 Squirrel Windows 安装/卸载事件处理逻辑。
export function handleSquirrelStartup() {
  if (process.platform !== "win32") {
    return false;
  }

  const cmd = process.argv[1];
  const target = path.basename(process.execPath);

  if (cmd === "--squirrel-install" || cmd === "--squirrel-updated") {
    runSquirrelCommand([`--createShortcut=${target}`], app.quit);
    return true;
  }

  if (cmd === "--squirrel-uninstall") {
    runSquirrelCommand([`--removeShortcut=${target}`], app.quit);
    return true;
  }

  if (cmd === "--squirrel-obsolete") {
    return true;
  }

  return false;
}
