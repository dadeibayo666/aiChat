# aichat

基于 **Electron + Vue 3 + TypeScript** 的桌面端 AI 对话应用，支持多模型供应商、流式回复、附件上传与主题/多语言设置。

## 功能特性

- **多供应商对话**：内置百度千帆（Qianfan）、阿里云百炼（Aliyun）、DeepSeek 等，可在设置中配置 API 凭证
- **流式输出**：主进程通过 IPC 将模型回复实时推送到界面
- **附件支持**
  - 图片：以 Base64 / 视觉模型方式发送
  - 文档（PDF、Word、TXT 等）：上传至 OpenAI 兼容接口的文件 API，并以 `fileid://` 形式引用
  - 代码文件：读取为 UTF-8 文本，嵌入 Markdown 代码块发送（单文件约 200KB 上限）
- **对话管理**：本地 IndexedDB（Dexie）持久化会话与消息
- **界面定制**：浅色 / 深色 / 跟随系统、强调色、字体大小
- **多语言**：中文 / English
- **安全文件访问**：自定义 `safe-file://` 协议，用于在渲染进程安全展示本地附件

## 技术栈

| 层级     | 技术                                              |
| -------- | ------------------------------------------------- |
| 桌面壳   | Electron 41、Electron Forge 7                     |
| 前端     | Vue 3、Pinia、Vue Router、Tailwind CSS 4、Reka UI |
| 构建     | Vite 5、TypeScript                                |
| 模型 SDK | `@baiducloud/qianfan`、`openai`（兼容模式）       |
| 本地存储 | Dexie                                             |

## 环境要求

- **Node.js** 18+（推荐 20 LTS）
- **npm** 9+
- **Windows**：打包安装程序使用 Squirrel；macOS 可生成 ZIP（见 `forge.config.ts`）

## 快速开始

```bash
# 克隆仓库
git clone https://github.com/dadeibayo666/aiChat.git
cd aiChat

# 安装依赖
npm install

# 开发模式（热重载）
npm start
```

首次启动后，在应用内打开 **设置 → 模型**，为各供应商填写并保存凭证，然后选择模型即可开始对话。

> 凭证保存在用户数据目录下的 `provider-credentials.json`，不会写入 Git 仓库。

## 配置说明

### 模型 API 凭证（推荐）

在 **设置 → 模型** 中按供应商填写字段（由 `src/providers/providerConfigs.ts` 驱动）：

| 供应商            | 字段                              |
| ----------------- | --------------------------------- |
| Qianfan           | Access Key、Secret Key            |
| Aliyun / DeepSeek | API Key、Base URL（含内置默认值） |

保存后主进程从 `userData/provider-credentials.json` 读取并用于发起对话。

### GitHub 发布 Token

在项目根目录 `.env` 中设置（勿提交到 Git）：

```env
GITHUB_TOKEN=ghp_xxxxxxxx
```

`forge.config.ts` 会在执行 `npm run publish` 时通过 `dotenv` 自动加载该变量。若未使用 `.env`，也可在终端临时设置：

```powershell
# PowerShell
$env:GITHUB_TOKEN = "ghp_xxxxxxxx"
npm run publish
```

Token 需对 `forge.config.ts` 中配置的仓库具备 **Contents: Read and write** 权限。

## 开发与构建

| 命令              | 说明                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------- |
| `npm start`       | 开发模式启动                                                                            |
| `npm run package` | 打包为可运行目录（`out/`）                                                              |
| `npm run make`    | 生成分发安装包（Windows：Squirrel Setup；macOS：ZIP）                                   |
| `npm run publish` | 构建并上传到 GitHub Releases（需配置 `GITHUB_TOKEN` 与 `forge.config.ts` 中的仓库信息） |
| `npm run lint`    | ESLint 检查                                                                             |

Windows 安装包输出示例：`out/make/squirrel.windows/x64/`。

开发环境下主窗口会自动打开 DevTools；打包后不会启用。

## 项目结构

```
aichat/
├── src/
│   ├── main.ts                 # Electron 主进程入口
│   ├── preload.ts              # 预加载脚本（contextBridge）
│   ├── renderer.ts             # 渲染进程入口
│   ├── main/                   # 主进程模块（IPC、协议、设置文件等）
│   ├── components/             # Vue 组件（对话、设置、消息列表等）
│   ├── providers/              # 模型供应商与附件转换逻辑
│   ├── stores/                 # Pinia 状态
│   ├── locale/                 # 界面文案
│   └── utils/                  # 共享工具（如附件展示）
├── forge.config.ts             # Electron Forge 打包与发布配置
├── vite.*.config.ts            # Vite 主进程 / 预加载 / 渲染进程配置
├── docs/
│   ├── ADDING_PROVIDER.md      # 新增模型供应商指南
│   └── FIXED_LOG.md            # 历史构建问题修复记录
└── assets/                     # 应用图标等资源
```

## 附件类型说明

发送消息时可附加：

- **图片**：`png`、`jpg`、`jpeg`、`gif`、`webp`、`bmp`
- **文档**：`pdf`、`doc`、`docx`、`txt`、`md`、`xml`、`rtf`
- **代码**：常见源码扩展名（如 `ts`、`py`、`vue`、`go` 等，见 `src/main/fileIpc.ts`）

用户选择的文件会复制到 `userData/uploads/`，消息中记录 `attachment` 元数据；向模型发送时由 `openAiAttachmentTransform.ts` 按类型转换。
