import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import { lookup } from "mime-types";
import type { ImessagesType } from "../type";

const MAX_CODE_ATTACHMENT_SIZE = 200 * 1024;

type OpenAICompatibleFileClient = {
  files: {
    create: (params: {
      file: ReturnType<typeof createReadStream>;
      purpose: any;
    }) => Promise<{ id: string }>;
  };
};

/** Convert local attachments into OpenAI-compatible chat message content. */
export async function transformOpenAiAttachments(
  messages: ImessagesType,
  client: OpenAICompatibleFileClient,
) {
  const transformedMessages = [];
  for (const msg of messages) {
    let transformMsgContent: string | any[];
    const imagePath =
      msg.attachment?.kind === "image" ? msg.attachment.path : undefined;
    const documentPath =
      msg.attachment?.kind === "document" ? msg.attachment.path : undefined;
    const codePath =
      msg.attachment?.kind === "code" ? msg.attachment.path : undefined;

    if (imagePath) {
      const imageBuffer = await fs.readFile(imagePath);
      const imageBase64 = imageBuffer.toString("base64");
      const mimeType = lookup(imagePath);
      transformMsgContent = [
        {
          type: "text",
          text: msg.content,
        },
        {
          type: "image_url",
          image_url: {
            url: `data:${mimeType};base64,${imageBase64}`,
          },
        },
      ];
    } else if (documentPath) {
      const fileObject = await client.files.create({
        file: createReadStream(documentPath),
        purpose: "file-extract" as any,
      });

      transformedMessages.push(
        {
          role: "system",
          content: "你是我的人工智能助手，协助我理解和总结文档内容",
        },
        {
          role: "system",
          content: `fileid://${fileObject.id}`,
        },
        {
          role: msg.role,
          content: msg.content,
        },
      );
      continue;
    } else if (codePath) {
      if (msg.attachment?.size && msg.attachment.size > MAX_CODE_ATTACHMENT_SIZE) {
        throw new Error("代码文件过大，请上传 200KB 以内的代码文件");
      }

      const codeContent = await fs.readFile(codePath, "utf-8");
      const fileName = msg.attachment?.name || "uploaded-code";
      const language = getCodeFenceLanguage(fileName);
      transformMsgContent = [
        `用户上传了代码文件：${fileName}`,
        "代码内容如下：",
        `\`\`\`${language}`,
        codeContent,
        "```",
        "",
        msg.content,
      ].join("\n");
    } else {
      transformMsgContent = msg.content;
    }

    transformedMessages.push({
      role: msg.role,
      content: transformMsgContent,
    });
  }
  return transformedMessages;
}

function getCodeFenceLanguage(fileName: string) {
  const ext = fileName.split(".").pop()?.toLowerCase();
  const map: Record<string, string> = {
    c: "c",
    cc: "cpp",
    cpp: "cpp",
    h: "c",
    hpp: "cpp",
    py: "python",
    js: "javascript",
    ts: "typescript",
    tsx: "tsx",
    jsx: "jsx",
    java: "java",
    go: "go",
    rs: "rust",
    cs: "csharp",
    php: "php",
    rb: "ruby",
    swift: "swift",
    kt: "kotlin",
    vue: "vue",
    html: "html",
    css: "css",
    scss: "scss",
    less: "less",
    json: "json",
    yaml: "yaml",
    yml: "yaml",
    toml: "toml",
    sql: "sql",
    sh: "bash",
    bash: "bash",
    bat: "bat",
    ps1: "powershell",
  };

  return ext ? map[ext] || ext : "";
}
