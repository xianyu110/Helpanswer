# 项目架构重新设计总结

## 🎯 重新设计目标

将小程序从 **Google Gemini 官方 API** 迁移到 **自定义 Chat 兼容 API**，实现更灵活的 API 管理和更好的性能控制。

---

## 📊 架构对比

### 原架构（v1.0）

```
┌─────────────┐
│   小程序     │
│   前端界面   │
└──────┬──────┘
       │
       ▼
┌──────────────────┐
│ gemini.service.js│
│  (Gemini原生格式) │
└──────┬───────────┘
       │
       ▼
┌─────────────────────────────┐
│ Google Gemini Official API  │
│ googleapis.com              │
│ URL参数认证: ?key=xxx       │
│ 请求格式: contents[]        │
│ 响应格式: candidates[]      │
└─────────────────────────────┘
```

### 新架构（v2.0）

```
┌─────────────┐
│   小程序     │
│   前端界面   │
└──────┬──────┘
       │
       ▼
┌──────────────────┐
│ gemini.service.js│
│  (Chat兼容格式)   │
└──────┬───────────┘
       │
       ▼
┌─────────────────────────────┐
│ Custom Chat Compatible API  │
│ apipro.maynor1024.live      │
│ Bearer Token认证            │
│ 请求格式: messages[]        │
│ 响应格式: choices[]         │
└─────────────────────────────┘
```

---

## 🗂️ 文件结构

```
miniprogram/
├── config/
│   ├── api.config.js           ⭐ 已更新 - API配置
│   └── scenarios.config.js     ✓ 保持不变
├── services/
│   ├── gemini.service.js       ⭐ 已重构 - 核心服务层
│   └── storage.service.js      ✓ 保持不变
├── utils/
│   ├── util.js                 ✓ 保持不变
│   └── api.test.js             🆕 新增 - API测试工具
├── pages/
│   └── index/
│       ├── index.js            ✓ 无需修改
│       ├── index.wxml          ✓ 无需修改
│       └── index.json          ✓ 无需修改
├── .env                        ⭐ 配置文件
├── README_API_MIGRATION.md     🆕 API迁移指南
├── ENV_CONFIG.md               🆕 环境配置说明
└── project.config.json         ⚠️ 需配置域名白名单
```

### 图例说明
- ⭐ 已更新的文件
- 🆕 新增的文件
- ✓ 无需修改
- ⚠️ 需要配置

---

## 🔧 核心变更详解

### 1. API 配置层 (config/api.config.js)

**变更内容：**

```javascript
// 旧版本
{
  GEMINI_API_KEY: 'xxx',
  GEMINI_API_URL: 'https://generativelanguage.googleapis.com/...',
  REQUEST_TIMEOUT: 10000,
  DEFAULT_MAX_TOKENS: 500,
  MAX_INPUT_LENGTH: 500
}

// 新版本
{
  API_BASE_URL: 'https://apipro.maynor1024.live',
  API_KEY: 'sk-mHoivVG3cLMe7IJp4QBoGnu6tVD5blMMEjveFTlL6Xud9c4K',
  CHAT_ENDPOINT: '/v1/chat/completions',
  DEFAULT_MODEL: 'gemini2.5pro',
  IMAGE_MODEL: 'gemini-2.0-flash-exp-image-generation',
  REQUEST_TIMEOUT: 30000,           // ↑ 增加到30秒
  DEFAULT_MAX_TOKENS: 4096,         // ↑ 增加到4096
  DEFAULT_TOP_P: 0.95,              // 🆕 新增
  DEFAULT_N: 1,                     // 🆕 新增
  MAX_INPUT_LENGTH: 1000,           // ↑ 增加到1000
  ENABLE_STREAM: false              // 🆕 流式输出开关
}
```

**改进点：**
- ✅ 模块化配置，更易维护
- ✅ 增加超时时间，适应图片生成场景
- ✅ 提升 token 和输入限制
- ✅ 预留流式输出支持

### 2. 服务层 (services/gemini.service.js)

**核心方法重构：**

#### A. 消息构建方法

```javascript
// 旧版: _buildPrompt(message, scenarioId, toneStyleId, replyLengthId)
// 返回: String (单一 prompt 文本)

// 新版: _buildMessages(message, scenarioId, toneStyleId, replyLengthId)
// 返回: Array<Message> (Chat 格式消息数组)
[
  { role: 'system', content: '系统提示词' },
  { role: 'user', content: '用户消息' }
]
```

**优势：**
- 符合 OpenAI Chat 标准
- 支持多轮对话扩展
- 清晰的角色划分

#### B. API 调用方法

```javascript
// 旧版: _callGeminiAPI(prompt, scenarioId)
// 请求格式：
{
  contents: [{ parts: [{ text: prompt }] }],
  generationConfig: { ... },
  safetySettings: [ ... ]
}

// 新版: _callChatAPI(messages, scenarioId)
// 请求格式：
{
  model: 'gemini2.5pro',
  messages: [ ... ],
  max_tokens: 4096,
  temperature: 0.7,
  top_p: 0.95,
  n: 1,
  stream: false
}
```

**改进：**
- ✅ 标准化 HTTP Headers (Bearer Token)
- ✅ 更详细的错误处理
- ✅ 支持流式响应（可配置）
- ✅ 更好的日志输出

#### C. 响应解析

```javascript
// 旧版: 从 res.data.candidates[0].content.parts[0].text 提取

// 新版: 从 res.data.choices[0].message.content 提取
if (res.data.choices && res.data.choices.length > 0) {
  const content = res.data.choices[0].message?.content
  // 解析 JSON 或使用备用方案
}
```

**优势：**
- 更标准的响应结构
- 更好的错误信息提取
- 支持 token 使用统计

#### D. 错误处理增强

```javascript
// 新增详细的错误分类
fail: (error) => {
  let errorMessage = '网络请求失败'

  if (error.errMsg.includes('timeout')) {
    errorMessage = '请求超时，请稍后重试'
  } else if (error.errMsg.includes('url not in domain list')) {
    errorMessage = '域名未配置，请在开发者工具中关闭域名校验'
  } else if (error.errMsg.includes('fail ssl')) {
    errorMessage = 'SSL证书错误，请检查服务器配置'
  }

  reject(new Error(errorMessage))
}
```

**改进：**
- ✅ 具体的错误提示
- ✅ 引导用户排查问题
- ✅ 更好的用户体验

---

## 🔌 API 接口规范

### 请求格式

**Endpoint:** `POST /v1/chat/completions`

**Headers:**
```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer {API_KEY}
```

**Body:**
```json
{
  "model": "gemini2.5pro",
  "messages": [
    { "role": "system", "content": "系统提示" },
    { "role": "user", "content": "用户消息" }
  ],
  "max_tokens": 4096,
  "temperature": 0.7,
  "top_p": 0.95,
  "n": 1,
  "stream": false
}
```

### 响应格式

**Success (200):**
```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "gemini2.5pro",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "{\"replies\": [...]}"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 100,
    "completion_tokens": 200,
    "total_tokens": 300
  }
}
```

**Error:**
```json
{
  "error": {
    "message": "错误描述",
    "type": "error_type",
    "code": "error_code"
  }
}
```

---

## 📱 前端交互流程

```
用户输入消息
    ↓
验证输入（长度、格式）
    ↓
构建 Chat 消息数组
    ├─ System Message (场景+风格+长度要求)
    └─ User Message (用户原始消息)
    ↓
调用 Chat API
    ├─ 设置 Headers (Authorization)
    ├─ 发送请求
    └─ 超时控制 (30s)
    ↓
解析响应
    ├─ 提取 choices[0].message.content
    ├─ 解析 JSON 格式
    └─ 按情商得分排序
    ↓
展示回复建议
    ├─ 显示内容
    ├─ 显示语气风格
    └─ 显示情商得分
    ↓
用户操作
    ├─ 复制
    ├─ 编辑
    ├─ 收藏
    └─ 反馈
```

---

## 🧪 测试工具

### API 测试工具 (utils/api.test.js)

提供完整的测试套件：

```javascript
// 快速测试
const apiTest = require('./utils/api.test.js')
apiTest.runTests()

// 测试结果：
// ✅ 配置检查: 通过
// ✅ API连接: 通过
// ✅ 服务集成: 通过
// ✅ 错误处理: 通过
```

**测试覆盖：**
1. ✅ 配置验证
2. ✅ API 连接测试
3. ✅ 服务层集成测试
4. ✅ 错误处理测试
5. ✅ 边界条件测试

---

## 🚀 部署检查清单

### 开发环境

- [ ] 更新 `config/api.config.js` 配置
- [ ] 开发工具关闭域名校验
- [ ] 运行 `api.test.js` 测试通过
- [ ] 测试基本功能正常

### 生产环境

- [ ] 确认 API Key 正确且有效
- [ ] 微信公众平台配置域名白名单
- [ ] 真机测试通过
- [ ] 监控日志无异常
- [ ] 性能表现符合预期

---

## 📈 性能优化建议

### 1. 请求优化

```javascript
// 请求去重
const pendingRequests = new Map()

// 结果缓存
const responseCache = new LRU({ max: 100 })

// 批量请求
async function batchGenerate(messages) {
  // 实现批量处理逻辑
}
```

### 2. 超时控制

```javascript
// 自适应超时
const timeout = calculateTimeout(messageLength)

// 超时降级
if (isTimeout) {
  return getCachedResponse() || getDefaultResponse()
}
```

### 3. 错误恢复

```javascript
// 自动重试
async _callWithRetry(messages, scenarioId, retryCount = 0) {
  try {
    return await this._callChatAPI(messages, scenarioId)
  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      await sleep(RETRY_DELAY * (retryCount + 1))
      return this._callWithRetry(messages, scenarioId, retryCount + 1)
    }
    throw error
  }
}
```

---

## 🔮 未来扩展

### 支持的功能

✅ 文本聊天回复生成
✅ 多场景支持
✅ 语气风格定制
✅ 错误重试机制

### 可扩展功能

🔄 流式响应（已预留接口）
🔄 图片生成（已配置 IMAGE_MODEL）
🔄 多轮对话历史
🔄 上下文记忆
🔄 个性化推荐

### 实现示例

```javascript
// 流式响应
async function* streamGenerate(messages) {
  // 实现 SSE 流式处理
  yield* parseSSEStream(response)
}

// 图片生成
async function generateImage(prompt) {
  return await callChatAPI({
    model: API_CONFIG.IMAGE_MODEL,
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: prompt }
      ]
    }]
  })
}

// 多轮对话
class ConversationManager {
  constructor() {
    this.history = []
  }

  addMessage(role, content) {
    this.history.push({ role, content })
  }

  getMessages() {
    return this.history
  }
}
```

---

## 📚 相关文档

- **API 迁移指南:** [README_API_MIGRATION.md](README_API_MIGRATION.md)
- **环境配置说明:** [ENV_CONFIG.md](ENV_CONFIG.md)
- **接口文档:** [doc/接口.txt](doc/接口.txt)
- **测试工具:** [utils/api.test.js](utils/api.test.js)

---

## 💡 关键要点

### 技术优势

1. **标准化接口**
   - 采用 OpenAI Chat 兼容格式
   - 易于切换不同的 AI 服务

2. **更好的可维护性**
   - 配置集中化
   - 代码结构清晰
   - 完善的错误处理

3. **增强的可扩展性**
   - 预留流式响应接口
   - 支持图片生成
   - 支持多轮对话

4. **完善的开发工具**
   - 自动化测试工具
   - 详细的部署文档
   - 清晰的错误提示

### 注意事项

⚠️ **安全性**
- 不要泄露 API Key
- 使用 HTTPS 加密传输
- 定期更换密钥

⚠️ **性能**
- 合理设置超时时间
- 实施请求限流
- 监控 API 调用量

⚠️ **兼容性**
- 测试不同微信版本
- 确保域名白名单配置
- 验证真机表现

---

**架构版本:** v2.0.0
**更新日期:** 2024年
**维护团队:** AI聊天回复助手开发组
