import "dotenv/config";
import { OpenAI } from "openai/client.js";
import { BaseProvider } from "./BaseProvider";
import type { ImessagesType, unifiedChunkProps } from "../type";
import { pathTransform } from "../tools";

export class OpenAIProvider extends BaseProvider {
  private client: OpenAI;
  constructor(apiKey: string, baseURL: string) {
    super();
    this.client = new OpenAI({
      apiKey,
      baseURL,
    });
  }
  async chat(messages: ImessagesType, model: string) {
    // 因为阿里云可以是实现读图功能 因此这里会对信息进行应该转换
    const transformedMessages = await pathTransform(messages);
    const stream = await this.client.chat.completions.create({
      messages: transformedMessages as any,
      model,
      stream: true,
    });
    // 这里如果直接使用this无法使用函数transformStream
    // 因为this的作用域原因 async *[Symbol.asyncIterator]() { ... }的 this 指向的是“迭代器对象本身”（即返回的那个对象），不是外层的 OpenAIProvider 实例
    // 因此需要重新命名 这里self的this的作用域就是整个类
    const self = this;
    return {
      // 流式 API按块返回数据时 使用async iterable来简化异步消费逻辑
      async *[Symbol.asyncIterator]() {
        for await (const chunk of stream) {
          // chunk 结构取决于 SDK（可能是 { choices: [...] } 或 { is_end, result }）
          // 处理 chunk（append to streamContent, update DB, send to renderer 等）
          yield self.transformStream(chunk);
        }
      },
    };
  }
  protected transformStream(
    chunk: OpenAI.Chat.Completions.ChatCompletionChunk,
  ): unifiedChunkProps {
    const choice = chunk.choices?.[0];
    if (!choice) {
      return {
        is_end: false,
        result: "",
      };
    }
    return {
      is_end: choice.finish_reason === "stop",
      result: choice.delta.content || "",
    };
  }
}
