import { ImessagesType, unifiedChunkProps } from '../type';

// 定义一个抽象类，作为所有模型供应商的基类，规定了chat方法的接口
// 也就是说每个子类必须实现chat方法，接受消息列表和模型名称作为参数，并返回一个Promise，最终解析为字符串（模型的回答） 
export abstract class BaseProvider {
  abstract chat(messages: ImessagesType, model: string): Promise<any>;
  // 定义一个流式数据转换函数
  protected abstract transformStream(chunk: any): unifiedChunkProps;
}