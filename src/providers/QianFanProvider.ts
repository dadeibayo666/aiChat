import { BaseProvider } from "./BaseProvider";
import type { ImessagesType, unifiedChunkProps } from "../type";

type QianfanClient = {
  chat: (
    payload: { messages: ImessagesType; stream: boolean },
    model: string,
  ) => Promise<AsyncIterable<unknown>>;
};

type ChatCompletionCtorType = new (config: {
  QIANFAN_ACCESS_KEY: string;
  QIANFAN_SECRET_KEY: string;
}) => QianfanClient;

export class QianFanProvider extends BaseProvider {
  private client: QianfanClient | null = null;
  private accessKeyId: string;
  private secretKey: string;

  constructor(accessKeyId: string, secretKey: string) {
    // 构造函数 初始化类
    super();
    this.accessKeyId = accessKeyId;
    this.secretKey = secretKey;
  }

  private async ensureClient() {
    if (this.client) {
      return this.client;
    }
    const qianfanModule = await import("@baiducloud/qianfan");
    const ChatCompletionCtor = (
      (qianfanModule as { ChatCompletion?: unknown }).ChatCompletion ??
      (
        qianfanModule as {
          default?: { ChatCompletion?: unknown };
        }
      ).default?.ChatCompletion
    ) as ChatCompletionCtorType | undefined;
    if (!ChatCompletionCtor) {
      throw new Error("Qianfan SDK load failed: ChatCompletion not found");
    }
    this.client = new ChatCompletionCtor({
      QIANFAN_ACCESS_KEY: this.accessKeyId,
      QIANFAN_SECRET_KEY: this.secretKey,
    });
    return this.client;
  }

  async chat(messages: ImessagesType, model: string) {
    const client = await this.ensureClient();
    const stream = await client.chat(
      {
        messages,
        stream: true, //启用流式返回
      },
      model,
    );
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
  protected transformStream(chunk: any): unifiedChunkProps {
    const { is_end, result } = chunk;
    return {
      is_end,
      result,
    };
  }
}
