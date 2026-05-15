# 新增模型供应商说明（当前版本）

本文基于当前实现：**动态 key/value 凭证结构 + `providerConfigs` 驱动表单**。

## 一、先理解当前数据流

1. 供应商标识使用 `ProviderProps.name`（如 `Qianfan`、`Aliyun`、`DeepSeek`）。
2. 对话发送时，渲染进程把 `providerName` 传给主进程（`src/components/Conversation.vue`）。
3. 主进程读取 `userData/provider-credentials.json`（`src/main/providerCredentialsFile.ts`）。
4. 凭证结构是：
   - `providers[providerName] = Array<{ key: string; value: string }>`
   - 类型定义见 `src/type.ts` 中 `ProviderCredentialsEntry`。
5. `src/providers/createProvider.ts` 中：
   - `validateChatProviderCredentials()` 负责校验；
   - `createProvider()` 负责按 `providerName` 构造具体 Provider 实例。

> 关键约束：`testData.ts`（或你自己的 providers 数据源）里的 `name`，必须和 `providerConfigs.ts`、`createProvider.ts` 里的分支名称完全一致（区分大小写）。

---

## 二、新增一个 OpenAI 兼容供应商（推荐路径）

下面以新增 `FooAI` 为例。

### 步骤 1：加入供应商基础信息

修改 `src/testData.ts` 的 `providers` 数组，新增一条 `ProviderProps`：
- `name: "FooAI"`（后续所有文件都用这个名字）
- `title`、`desc`、`avatar`、`models` 等

### 步骤 2：配置该供应商的表单字段

修改 `src/providers/providerConfigs.ts`：
1. 在 `providerConfigs` 里增加 `FooAI` 键；
2. 最简配置通常为：
   - `apiKey`
   - `baseUrl`（可给 `defaultValue`）

示例（概念）：
- `FooAI: [{ key: "apiKey", ... }, { key: "baseUrl", ... }]`

> `SettingsModels.vue` 会自动按这个配置动态渲染输入框，无需再写 `v-if` 分支。

### 步骤 3：配置默认 Base URL（可选但建议）

如果是 OpenAI 兼容接口，建议在 `src/providers/openAiCompatibleDefaultBaseUrl.ts` 增加：
- `FooAI: "https://你的官方兼容地址"`

并在 `providerConfigs.ts` 的 `defaultValue` 中使用它（或直接写死）。

### 步骤 4：在工厂方法里接入

修改 `src/providers/createProvider.ts`：
1. 在 `validateChatProviderCredentials()` 中增加 `case "FooAI"` 校验逻辑；
2. 在 `createProvider()` 中增加 `case "FooAI"` 构造逻辑：
   - 用 `getConfigValue(..., "apiKey")`
   - 用 `getConfigValue(..., "baseUrl")` + 默认值
   - `new OpenAIProvider(apiKey, baseURL)`

> 你也可以把 `FooAI` 和 `Aliyun`、`DeepSeek` 放进同一分支（如果字段与行为完全一致）。

### 步骤 5：运行与验证

1. 打开「设置 → 模型」，确认 `FooAI` 字段自动出现；
2. 保存后检查 `provider-credentials.json` 是否写入：
   - `providers.FooAI = [{ key, value }, ...]`
3. 选择 `FooAI` 发起对话，确认：
   - 未触发 `Unsupported provider: FooAI`
   - 未触发凭证校验错误

---

## 三、新增非 OpenAI 协议供应商（如千帆风格）

若新供应商不是 OpenAI 兼容接口，步骤和上面类似，但有两点不同：

1. 在 `providerConfigs.ts` 定义它需要的 key（例如 `accessKey` / `secretKey`）。
2. 在 `createProvider.ts` 的 `createProvider()` 中使用对应 Provider 类（例如新建 `FooProvider`），不要走 `OpenAIProvider`。

---

## 四、老用户数据注意事项（Dexie）

`src/db.ts` 的 `initProviders()` 仅在 `db.providers` 为空时执行 `bulkAdd`。  
这意味着：**仅修改 `testData.ts` 不会自动给已有用户插入新供应商**。

可选方案：
- 做 Dexie 升级迁移；
- 或在应用里提供“同步默认供应商”；
- 或测试时清空本地数据库后重启。

---

## 五、最小修改清单

新增一个供应商至少要改这些文件：

1. `src/testData.ts`（供应商展示与可选模型）
2. `src/providers/providerConfigs.ts`（动态表单字段定义）
3. `src/providers/createProvider.ts`（校验 + 实例创建）
4. `src/providers/openAiCompatibleDefaultBaseUrl.ts`（若需要默认 Base URL）

通常不需要改：
- `src/components/SettingsModels.vue`（已改为动态渲染）
- `src/main/providerCredentialsFile.ts`（已支持通用 key/value 数组）
- `src/preload.ts`、`src/interface.d.ts`（IPC 接口通用）

---

## 六、复制即可用模板（以 `FooAI` 为例）

下面两段可直接复制。把 `FooAI`、默认 `baseUrl`、`models` 换成你的供应商即可。

### 1) `src/providers/providerConfigs.ts` 模板片段

```ts
// 方式 A：如果你已有 openAiCompatibleDefaultBaseUrl 映射
FooAI: [
  { key: "apiKey", label: "apiKey", inputType: "password", defaultValue: "" },
  {
    key: "baseUrl",
    label: "baseUrl",
    inputType: "url",
    defaultValue: "https://api.fooai.com/v1",
  },
],
```

若你想沿用现有 helper，也可以写成：

```ts
FooAI: openAiCompatibleConfig("FooAI"),
```

同时在 `openAiCompatibleDefaultBaseUrl.ts` 增加：

```ts
FooAI: "https://api.fooai.com/v1",
```

### 2) `src/providers/createProvider.ts` 模板片段

在 `validateChatProviderCredentials` 里增加 `case "FooAI"`（可与 Aliyun/DeepSeek 同逻辑）：

```ts
case "FooAI": {
  const apiKey = getConfigValue(persisted, "apiKey");
  const userBaseUrl = getConfigValue(persisted, "baseUrl");
  if (!apiKey && !userBaseUrl) {
    return `[${providerName}] 未找到有效的 OpenAI 兼容凭证，请在「设置 → 模型」中填写并保存。`;
  }
  if (!apiKey) {
    return `[${providerName}] API Key 未填写或仅包含空白，请在「设置 → 模型」中填写并保存。`;
  }
  const def =
    getConfigDefaultValue(providerName, "baseUrl") ||
    openAiCompatibleDefaultBaseUrl(providerName);
  const raw = userBaseUrl || trimStr(def);
  const parsed = tryParseHttpBaseUrl(providerName, raw);
  return parsed.ok ? null : parsed.message;
}
```

在 `createProvider` 里增加 `case "FooAI"`：

```ts
case "FooAI": {
  const defaultBase =
    getConfigDefaultValue(providerName, "baseUrl") ||
    openAiCompatibleDefaultBaseUrl(providerName);
  const baseURL = resolveBaseUrl(
    getConfigValue(persisted, "baseUrl"),
    defaultBase,
  );
  return new OpenAIProvider(getConfigValue(persisted, "apiKey"), baseURL);
}
```

> 如果你的新供应商完全是 OpenAI 兼容协议，也可以直接把 `FooAI` 合并进现有 `Aliyun` / `DeepSeek` 的 `case`，减少重复代码。
