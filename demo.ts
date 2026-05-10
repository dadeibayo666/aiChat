import { createRequire } from "module";
// Some third-party packages (like @baiducloud/qianfan) may be distributed as CommonJS
// and internally use `require`. When the app runs under ESM (package.json type: "module"
// and Vite outputs ESM), `require` is not defined. Use createRequire to load CommonJS modules.
const require = createRequire(import.meta.url);
// const { ChatCompletion } = require("@baiducloud/qianfan");
import "dotenv/config";
import { OpenAI } from "openai/client.js";
// import fs from "node:fs/promises";
import fs from "fs";

const main = async () => {
  // 百度千帆：创建 ChatCompletion 实例(初始化)
  // const client = new ChatCompletion();
  // const stream = await client.chat(
  //   {
  //     messages: [
  //       {
  //         role: "user",
  //         content: "你好！",
  //       },
  //       {
  //         role: "assistant",
  //         content: "你好，请问有什么我可以帮助你的吗？",
  //       },
  //       {
  //         role: "user",
  //         content: "我在北京，周末可以去哪里玩？",
  //       },
  //       {
  //         role: "assistant",
  //         content:
  //           "北京有很多适合周末游玩的地方，以下是一些推荐：\n\n1. 颐和园：一个美丽的皇家园林，适合散步和欣赏自然风光。\n2. 天坛公园：一个历史悠久的宗教场所，可以了解中国古代的祭祀文化。\n3. 北京动物园：适合带孩子一起去，可以看到各种各样的动物。\n4. 南锣鼓巷：一个充满艺术氛围的胡同区，有很多特色小店和咖啡馆。\n5. 八达岭长城：如果你喜欢户外活动，可以去长城徒步，欣赏壮丽的景色。\n\n希望这些建议对你有帮助！",
  //       },
  //       {
  //         role: "user",
  //         content: "能不能给我推荐一些适合在北京周末游玩的地方？",
  //       }
  //     ],
  //     stream: true, //启用流式返回
  //   },
  //   "ERNIE-X1-Turbo-32K",
  // );
  // for await (const chunk of stream as AsyncIterableIterator<any>) {
  //   console.log(chunk);
  // }

  // 通义千问：创建 OpenAI 实例(初始化)
  const client = new OpenAI({
    apiKey: process.env.AICHAT_API_KEY,
    baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
  });
  // 千问：读取长文本内容
  // 上传文件
  const fileObject = await client.files.create({
    file: fs.createReadStream(
      "E:\\vue3_projects\\vue3_ts_aichat\\aichat\\Basys3ReferenceManual.pdf",
    ),
    purpose: "file-extract" as any,
  });

  const stream = await client.chat.completions.create({
    messages: [
      {
        role: "system",
        content: "你是我的人工智能助手，协助我理解和总结文档内容",
      },
      {
        role: "system",
        content: `fileid://${fileObject.id}`,
      },
      {
        role: "user",
        content: "请总结一下这份文档的主要内容。",
      },
    ],
    model: "qwen-long-latest",
    stream: true, //启用流式返回
  });

  for await (const chunk of stream) {
    console.log(chunk.choices[0].delta);
  }
  // 读取图片
  // const imageBuffer = await fs.readFile(
  //   "E:\\vue3_projects\\vue3_ts_aichat\\aichat\\dog_and_girl.jpeg",
  // );
  // // 将图片转换为 base64 格式
  // const imageBase64 = imageBuffer.toString('base64');
  //   const stream = await client.chat.completions.create({
  //     messages: [
  //       {
  //         role: "user",
  //         content: [
  //           {
  //             type: "image_url",
  //             image_url: {
  //               url: `data:image/jpeg;base64,${imageBase64}`,
  //             },
  //           },
  //           { type: "text", text: "图中描绘的是什么景象?" },
  //         ],
  //       },
  //     ],
  //     model: "qwen3-vl-plus",
  //     stream: true, //启用流式返回
  //   });
  //   for await (const chunk of stream) {
  //     console.log(chunk.choices[0].delta);
  //   }
};

main();


