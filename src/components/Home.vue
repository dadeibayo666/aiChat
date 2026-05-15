<template>
  <div class="home">
    <div class="conversation">
      <div class="ml-4 mt-8">
        <ProviderSelect v-model="modelSelect" :items="providers" />
      </div>
      <div class="h-105 flex flex-col items-center justify-center">
        <h2 class="mb-3 text-2xl text-gray-700 dark:text-gray-200">{{ t.homeHint }}</h2>
        <ConversationAera
          @send-message="createConversation"
          :disabled="currentProvider === null"
        />
      </div>
    </div>
    <ToastAlert
      v-model:open="isModelSelectEmpty"
      description="请输入问题"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import ProviderSelect from "./ProviderSelect.vue";
import ConversationAera from "./ConversationAera.vue";
import ToastAlert from "./ToastAlert.vue";
import { db } from "../db";
import useConversationStore from "../stores/conversation";
import useProvidersStore from "../stores/providers";
import { useAppSettings } from "../composables/useAppSettings";
import { getAppStrings } from "../locale/appStrings";
import type { MessageAttachment } from "../type";

const conversationStore = useConversationStore();
const providersStore = useProvidersStore();
const { settings } = useAppSettings();
const t = computed(() => getAppStrings(settings.value.locale));

// 拿到选择的模型字符串，格式为 "providerId-modelName"，例如 "1/gpt-3.5"
const modelSelect = ref<string>("");
// 声明一个变量 记录当前modelSelect是否为空
const isModelSelectEmpty = ref(false);

const router = useRouter();

// 对拿到的数据进行处理，提取出 providerId 和 modelName
const currentProvider = computed(() => {
  if (!modelSelect.value) {
    return null;
  }
  const [providerId, selectedModel] = modelSelect.value.split("/");
  return {
    providerId: parseInt(providerId), // 将 providerId 转换为整数(number)
    selectedModel,
  };
});

const providers = computed(() => providersStore.providersItems);

onMounted(async () => {
  // 从数据库中获取所有的提供者数据并赋值给 providers 变量
  await providersStore.fetchProviders();
});

// 当发送按钮被点击时 createConversation 函数会被调用，接收输入的消息内容作为参数
// 我们需要把得到的providerId和modelName与消息内容一起作为参数添加到本地存储的conversations中
const createConversation = async (
  question: string,
  attachment?: MessageAttachment,
) => {
  // 拿到providerId和selectModel
  const cp = currentProvider.value;
  // trim question and validate inputs
  const trimmed = question?.trim() ?? "";
  if (!trimmed || !cp) {
    // show toast when question empty or no model selected
    isModelSelectEmpty.value = true;
    return;
  }
  // clear toast flag when inputs are valid
  isModelSelectEmpty.value = false;
  const { providerId, selectedModel } = cp;

  // 如果用户上传了附件，就先把附件保存到 userData 目录下，并拿到新的路径
  let storedAttachment: MessageAttachment | null = null;
  if (attachment) {
    try {
      const storedPath = await window.electronAPI.saveFileToUserData(
        attachment.path,
      );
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
  // console.log('保存的图片路径:', storedPath);

  // 对创建时间进行处理
  const currentTime = new Date().toISOString();

  // 创建新对话
  const conversationId = await conversationStore.createConversation({
    title: question,
    selectedModel,
    createdAt: currentTime,
    updatedAt: currentTime,
    providerId,
  });

  // 创建新消息
  const newMessageId = await db.messages.add({
    conversationId,
    content: question,
    type: "question",
    createdAt: currentTime,
    updatedAt: currentTime,
    ...(storedAttachment && { attachment: storedAttachment }), // 如果存在附件，则随消息保存
  });

  // 路由到新创建的对话页面
  // 这里的 init 参数是为了在 Conversation 页面加载时能够知道是从 Home 页面新创建的对话，并且可以根据这个参数来定位到新创建的消息
  router.push(`/conversation/${conversationId}?init=${newMessageId}`);
};
</script>
