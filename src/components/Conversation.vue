<template>
  <div class="h-full flex flex-col min-h-0">
    <div
      v-if="currentConversation"
      class="w-full bg-gray-200 border-b border-gray-200 flex items-center justify-between p-2 dark:bg-gray-900 dark:border-gray-700"
    >
      <h3 class="font-semibold text-gray-800 ml-2 dark:text-gray-100">
        {{ currentConversation.title }}
      </h3>
      <span class="text-sm text-gray-500 dark:text-gray-400">{{
        dayjs(currentConversation.updatedAt).format("YYYY-MM-DD HH:mm")
      }}</span>
    </div>
    <div class="flex-1 w-[90%] mx-auto p-2 overflow-auto min-h-0">
      <MessageList :messages="filteredMessages" ref="messageListRef" />
    </div>
    <div class="flex-none flex items-center justify-center p-2">
      <ConversationAera
        @send-message="sendNewMessage"
        :disabled="messagesStore.isMessageLoading"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed, nextTick } from "vue";
import dayjs from "dayjs";
import { useRoute } from "vue-router";
import { db } from "../db";
import MessageList from "./MessageList.vue";
import ConversationAera from "./ConversationAera.vue";
import type {
  ConversationProps,
  MessageProps,
  MessageStatus,
  MessageListInstance,
  MessageAttachment,
} from "../type";
import useConversationStore from "../stores/conversation";
import useMessagesStore from "../stores/messages";

// 拿到messageList的ref
const messageListRef = ref<MessageListInstance>();

const conversationStore = useConversationStore();
const messagesStore = useMessagesStore();

const route = useRoute();
let conversationId = ref(parseInt(route.params.id as string));
const filteredMessages = computed(() => messagesStore.messagesItems);
// make currentConversation writable to avoid "cannot assign to 'value' because it is a read-only property"
const currentConversation = ref<ConversationProps | null>(
  conversationStore.getConversationById(conversationId.value) || null,
);

// 为解决可以在一个对话中连续进行多轮提问和问答
// 我们首先需要过滤当前消息列表 拿到状态不是loading的消息
// 并把得到的消息映射成一个新数组 符合发送给ai的消息格式
const sendedMessages = computed(() =>
  filteredMessages.value
    .filter((msg) => msg.status !== "loading" && msg.status !== "error")
    .map((msg) => {
      const attachment = msg.attachment
        ? {
            kind: msg.attachment.kind,
            path: msg.attachment.path,
            ...(msg.attachment.name && { name: msg.attachment.name }),
            ...(msg.attachment.mimeType && { mimeType: msg.attachment.mimeType }),
            ...(msg.attachment.size && { size: msg.attachment.size }),
          }
        : undefined;
      return {
        role: msg.type === "question" ? "user" : "assistant",
        content: msg.content,
        ...(attachment && { attachment }), // 如果消息中存在附件，则将其包含在发送给 AI 的消息对象中
      };
    }),
);

// 当点击发送按钮时 再次发送新消息的情况
const sendNewMessage = async (
  question: string,
  attachment?: MessageAttachment,
) => {
  // 如果用户上传了附件，就先把附件保存到 userData 目录下，并拿到新的路径
  let storedAttachment: MessageAttachment | null = null;
  if (attachment) {
    try {
      const storedPath =
        await window.electronAPI.saveFileToUserData(attachment.path);
      storedAttachment = {
        kind: attachment.kind,
        path: storedPath,
        ...(attachment.name && { name: attachment.name }),
        ...(attachment.mimeType && { mimeType: attachment.mimeType }),
        ...(attachment.size && { size: attachment.size }),
      };
    } catch (error) {
      console.error("保存附件失败:", error);
      // 这里可以选择继续创建对话，或者直接返回不创建
      // return; // 如果选择不创建对话，可以取消注释这行
    }
  }

  // 再次创建新消息
  await messagesStore.createMessage({
    conversationId: conversationId.value,
    content: question,
    type: "question",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...(storedAttachment && { attachment: storedAttachment }),
  });
  // 得到初始的回复 并向主进程发送新的提问
  await createMessageLists();
};

// 从路由中拿到最新消息的id
const initMessageId = parseInt(route.query.init as string);
// 创建新消息 作为发送提问的最初回复
const createMessageLists = async () => {
  const initMessageData: Omit<MessageProps, "id"> = {
    conversationId: conversationId.value,
    content: "",
    type: "answer",
    status: "loading",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // 将新消息添加到数据库中，并获取生成的消息ID
  const newMessageId = await messagesStore.createMessage(initMessageData);
  // 发送新的提问信息时也需要随之滚动
  await srollIntoViewAtMessageList();

  // 向主进程发送事件
  if (currentConversation.value) {
    // prefer primary-key lookup to avoid unindexed where queries
    const provider = await db.providers.get(
      currentConversation.value.providerId as number,
    );
    if (provider) {
      await window.electronAPI.startChat({
        messages: sendedMessages.value,
        providerName: provider.name,
        selectedModel: currentConversation.value.selectedModel,
        messageId: newMessageId,
      });
    }
  }
};

// 对话页面滚动到底部逻辑
const srollIntoViewAtMessageList = async () => {
  await nextTick();
  if (messageListRef.value) {
    messageListRef.value?.ref.scrollIntoView({
      block: "end",
      behavior: "smooth",
    });
  }
};

watch(
  () => route.params.id,
  async (newId) => {
    conversationId.value = parseInt(newId as string);
    // use primary-key get to avoid where on possibly non-indexed fields
    currentConversation.value = (await db.conversations.get(
      conversationId.value as number,
    )) as any;
    await messagesStore.fetchMessagesByConversationId(conversationId.value);
    // 对话发生变动时滚动到底部
    await srollIntoViewAtMessageList();
  },
);

// 声明一个变量记录对话中的最新一条提问
let lastQuestion = computed(() =>
  messagesStore.getLastQuestion(conversationId.value),
);

// 对于页面滚动的优化
// 当输出的内容不换行时 不需要进行滚动
// 是否进行滚动函数
let currentMessageViewHeight = 0;
const checkScrollIntoView = async () => {
  if (messageListRef.value) {
    const newHeight = messageListRef.value.ref.clientHeight;
    if (newHeight > currentMessageViewHeight) {
      // 先把新高度赋给当前高度
      currentMessageViewHeight = newHeight;
      // 再滚动
      await srollIntoViewAtMessageList();
    }
  }
};

onMounted(async () => {
  // ensure we pass primitive values (not refs) to Dexie APIs
  currentConversation.value = (await db.conversations.get(
    conversationId.value,
  )) as any;
  await messagesStore.fetchMessagesByConversationId(conversationId.value);
  // 进入页面时滚动到底部
  await srollIntoViewAtMessageList();

  // 如果 initMessageId 存在，说明是从 Home 页面新创建的对话，并且需要创建一个新的消息来作为提问的最初回复
  if (initMessageId) {
    await createMessageLists();
  }

  // 用于接受流式数据的变量
  let streamContent = "";
  // 在这里接收主进程传来的流式数据
  // 每次接收到主进程的 chunk，都会触发这个回调
  window.electronAPI.chatResponse(async (streamData) => {
    const { messageId, data } = streamData;
    streamContent += data.result ?? "";
    const status: MessageStatus = data.is_error
      ? "error"
      : data.is_end
        ? "finished"
        : "streaming";
    const updateData = {
      status,
      updatedAt: new Date().toISOString(),
      content: streamContent,
    };
    await messagesStore.updateMessage(messageId, updateData);
    if (data.is_end) {
      streamContent = "";
    }
    // 数据流式渲染到页面中也需要进行滚动
    await nextTick();
    checkScrollIntoView();
  });
});
</script>
