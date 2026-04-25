# 修正日志 — Electron + Vite + TypeScript 项目运行错误修复

## 概要

在使用 Electron (electron-forge + Vite) 启动项目时，运行主进程出现了多个与模块系统和路径相关的错误，导致 Electron 窗口无法正常启动。已对构建配置和主进程源码进行修改并验证，问题得到解决。

## 出现的错误（现象）

- 初始错误：
  - Runtime error 弹窗：`ReferenceError: require is not defined in ES module scope, you can use import instead`
    - 触发时机：Electron 加载构建产物 `.vite/build/main.js` 时。
    - 原因表现：构建产物包含 CommonJS 风格的 `require(...)` 调用，但工程的 `package.json` 内设置了 `"type": "module"`，Electron 以 ESM 加载导致 `require` 未定义。

- 后续错误（在尝试修复后出现）：
  - `ReferenceError: __dirname is not defined`（ESM 环境下未定义 CommonJS 全局变量）。
  - 构建时报错：`"fileURLToPath" is not exported by "__vite-browser-external"`（在构建时 Vite 用浏览器外部替代 node:url，导致 fileURLToPath 不可用）。

## 根因分析

- Vite 默认将某些 Node 内建模块或包按打包策略处理，导致主进程构建产物中把 Electron/Node 原生模块与工具库打包进输出或者替换为浏览器端外部实现，从而：
  1. 生成了 `require('electron')` 等 CommonJS 形式的语句，与 `package.json` 的 ESM 模式冲突。
  2. 在 ESM 下直接使用 `__dirname` 会导致运行时未定义。
  3. 在未把 `node:url` 明确设为 external 时，Vite 有时会把该导入处理成浏览器端外部（`__vite-browser-external`），造成 `fileURLToPath` 在构建阶段不可用。

## 解决方案（步骤）

1. 将主进程构建改为生成 ESM 输出，并把 Node / Electron 原生模块设置为外部（external）：
   - 修改文件：`vite.main.config.ts`
   - 主要改动：
     - 使用 library 构建，formats 设置为 `['es']`，确保 Rollup 输出 ESM。
     - 在 `rollupOptions.external` 中加入：`'electron'`、`'electron-squirrel-startup'`、`'fs'`、`'path'`、`'node:path'`、`'url'`、`'node:url'`、`'child_process'`、`'util'`、`'tty'`、`'net'` 等运行时/内建模块，避免它们被打包成 `require()`。

2. 在主进程源码中用 ESM 兼容方式替代 `__dirname`/`__filename`：
   - 修改文件：`src/main.ts`
   - 主要改动：
     - `import { fileURLToPath } from 'node:url';`
     - `const __filename = fileURLToPath(import.meta.url);`
     - `const __dirname = path.dirname(__filename);`
   - 这样可以在 ESM 模式下获得等价的文件/目录路径。

3. 确保 `fileURLToPath` 来自 Node 运行时而非被 Vite 替换：
   - 把 `'url'` 和 `'node:url'` 加入 `rollupOptions.external`（见步骤1），避免构建时报错 `"fileURLToPath is not exported by '__vite-browser-external'"`。

4. 重新构建并运行验证：
   - 执行：`npx vite build --config vite.main.config.ts`（或直接运行 `npm start`，electron-forge 会触发插件构建）。
   - 检查 `.vite/build/main.js`，验证输出为 ESM import 语法并且包含由 `fileURLToPath(import.meta.url)` 生成的 dirname 变量，而非未定义的 `__dirname` 或 `require()`。

## 修改的文件（主要）

- 修改：`vite.main.config.ts`
  - 改为 ESM 输出（formats: ['es']），并在 rollupOptions.external 中列出 node/electron 内建模块（包括 `node:url`）。
- 修改：`src/main.ts`
  - 增加 `import { fileURLToPath } from 'node:url'` 并用 `fileURLToPath(import.meta.url)` + `path.dirname()` 构造 `__dirname`。
- 其他（已存在 / 已变更以辅助定位）：
  - `.vite/build/main.js`（构建产物 — 用于验证，非源代码修改）。

## 验证方法（已执行）

- 运行构建：
  - `npx vite build --config vite.main.config.ts`
  - 构建产物 `.vite/build/main.js` 开头示例（成功案例）：
    ```javascript
    import { app as e, BrowserWindow as r } from "electron";
    import i from "node:path";
    import { fileURLToPath as a } from "node:url";
    const l = a(import.meta.url),
      n = i.dirname(l);
    ```
  - 这表明 `electron`、`node:path`、`node:url` 都未被打包，且 ESM import 正确存在。

- 启动 Electron：
  - 运行 `npm start`（electron-forge start）；
  - Electron 成功构建并启动，且之前的 `require is not defined` 与 `__dirname is not defined` 错误已被修复（现已生成以 ESM 为准的主进程脚本）。

## 备选/补充说明

- 如果后续出现某些第三方依赖仍被打包为 `require(...)`，请把这些包名加入 `rollupOptions.external` 列表，或者按需调整构建策略（例如使用 commonjs 插件并确保输出与 package.json 的 type 一致）。
- ESLint 的 import 解析问题（例如 `Unable to resolve path to module '@vitejs/plugin-vue'`）已通过安装并配置 `eslint-import-resolver-typescript` 与添加 SFC shims (`src/env.d.ts`) 得到解决（若仍有 IDE 中的红线，可能需要重启 TS/IDE 服务器）。

## 结论

- 根本原因是主进程构建策略与 package.json 中的 ESM 声明不匹配，以及在 ESM 环境下直接使用 CommonJS 全局变量（如 `__dirname`）。
- 通过把主进程输出改为 ESM、将 Node/Electron 内建模块设为 external，并在源码中使用 `fileURLToPath(import.meta.url)` 构造 `__dirname`，成功解决了构建时与运行时的错误。

---

_日志自动生成 — 如需把该文件加入 git 并提交，请回复“创建提交”，我会继续为你提交到本地仓库。_
