import fs from "node:fs/promises";
import { lookup } from "mime-types";
import { ImessagesType } from "./type";

export async function pathTransform(messages: ImessagesType) {
  const transformedMessages = [];
  for (const msg of messages) {
    // 声明一个变量覆盖原来的 content，默认值是文本内容
    let transformMsgContent: string | any[];
    if (msg.imagePath) {
      // 如果消息中存在 imagePath，则将其转换为 base64 数据 URL
      const imageBuffer = await fs.readFile(msg.imagePath);
      const imageBase64 = imageBuffer.toString("base64");
      // lookup(msg.imagePath) 可以根据文件路径自动推断 MIME 类型
      const mimeType = lookup(msg.imagePath);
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
    } else {
      // 如果没有 imagePath，则保持原来的文本内容
      transformMsgContent = msg.content;
    }
    transformedMessages.push({
      role: msg.role,
      content: transformMsgContent,
    });
  }
  return transformedMessages;
}