# API 迁移指南

本文档说明如何将小程序从 Google Gemini 官方 API 迁移到自定义 Chat 兼容 API。

## 📋 迁移概述

### 主要变更

| 项目 | 原版本 | 新版本 |
|------|--------|--------|
| API格式 | Gemini 原生格式 | OpenAI Chat 兼容格式 |
| Endpoint | googleapis.com | apipro.maynor1024.live |
| 认证方式 | URL参数 `?key=` | Bearer Token |
| 模型 | gemini-2.5-pro | gemini2.5pro |
| 请求格式 | `contents[]` | `messages[]` |
| 响应格式 | `candidates[]` | `choices[]` |

---

## 🔧 配置步骤

### 1. API 配置

配置文件：`config/api.config.js`

```javascript
{
  API_BASE_URL: 'https://apipro.maynor1024.live',
  API_KEY: 'sk-mHoivVG3cLMe7IJp4QBoGnu6tVD5blMMEjveFTlL6Xud9c4K',
  DEFAULT_MODEL: 'gemini2.5pro',
  CHAT_ENDPOINT: '/v1/chat/completions'
}
```

### 2. 微信公众平台域名配置

**重要：** 必须在微信公众平台配置服务器域名白名单

1. 登录 [微信公众平台](https://mp.weixin.qq.com)
2. 进入 **开发 → 开发管理 → 开发设置 → 服务器域名**
3. 添加 **request 合法域名**：
   ```
   https://apipro.maynor1024.live
   ```
4. 保存配置（每月只能修改5次，请谨慎操作）

### 3. 本地开发配置

开发工具中临时跳过域名校验：

1. 打开微信开发者工具
2. 点击右上角 **详情**
3. 勾选 **不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书**

---

## 📡 API 接口说明

### 请求格式

**Endpoint:** `POST https://apipro.maynor1024.live/v1/chat/completions`

**Headers:**
```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer sk-mHoivVG3cLMe7IJp4QBoGnu6tVD5blMMEjveFTlL6Xud9c4K
```

**Request Body:**
```json
{
  "model": "gemini2.5pro",
  "messages": [
    {
      "role": "system",
      "content": "你是一个聊天助手..."
    },
    {
      "role": "user",
      "content": "请帮我生成回复建议"
    }
  ],
  "max_tokens": 4096,
  "temperature": 0.7,
  "top_p": 0.95,
  "n": 1,
  "stream": false
}
```

### 响应格式

**Success Response:**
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
        "content": "{\"replies\": [{\"content\": \"...\", \"toneStyle\": \"温柔\", \"eqScore\": 8}]}"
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

**Error Response:**
```json
{
  "error": {
    "message": "错误信息",
    "type": "invalid_request_error",
    "code": "invalid_api_key"
  }
}
```

---

## 🧪 测试步骤

### 1. 开发工具测试

1. 打开微信开发者工具
2. 加载项目
3. 在控制台中测试 API 调用：

```javascript
// 测试代码
const geminiService = require('./services/gemini.service.js')

geminiService.generateReplies({
  message: '你好',
  scenarioId: 'general'
}).then(replies => {
  console.log('生成结果:', replies)
}).catch(error => {
  console.error('生成失败:', error)
})
```

### 2. 真机测试

1. 确保已在微信公众平台配置域名白名单
2. 扫码预览小程序
3. 测试各个功能场景

### 3. 检查清单

- [ ] API配置正确（URL、Key、Model）
- [ ] 域名白名单已配置
- [ ] 能够成功调用API
- [ ] 能够正确解析响应
- [ ] 错误处理正常
- [ ] 重试机制工作正常
- [ ] 历史记录保存正常
- [ ] 收藏功能正常

---

## 🔍 调试技巧

### 查看请求日志

在 `services/gemini.service.js` 的 `_callChatAPI` 方法中已添加日志：

```javascript
console.log('API响应:', res)
```

在微信开发者工具的**控制台**中查看详细请求日志。

### 常见错误

#### 1. 网络请求失败

**错误信息:** `网络请求失败，请检查网络连接`

**解决方案:**
- 检查域名白名单配置
- 检查网络连接
- 确认 API 服务可访问

#### 2. 401 Unauthorized

**错误信息:** `API 请求失败: 401`

**解决方案:**
- 检查 API_KEY 是否正确
- 确认 Authorization header 格式正确

#### 3. 解析响应失败

**错误信息:** `解析 API 响应失败`

**解决方案:**
- 检查 API 返回格式是否符合预期
- 查看控制台日志中的原始响应
- 确认 JSON 格式正确

#### 4. 超时错误

**错误信息:** `request:fail timeout`

**解决方案:**
- 增加 `REQUEST_TIMEOUT` 配置
- 检查网络速度
- 确认 API 服务响应时间

---

## 🚀 性能优化建议

### 1. 缓存策略

考虑对常见消息进行本地缓存：

```javascript
// 示例：简单的内存缓存
const responseCache = new Map()

function getCachedResponse(message) {
  return responseCache.get(message)
}

function setCachedResponse(message, replies) {
  if (responseCache.size > 100) {
    // 清除最早的缓存
    const firstKey = responseCache.keys().next().value
    responseCache.delete(firstKey)
  }
  responseCache.set(message, replies)
}
```

### 2. 请求去重

避免短时间内重复请求相同内容：

```javascript
let pendingRequests = new Map()

async function generateRepliesWithDedup(params) {
  const key = JSON.stringify(params)

  if (pendingRequests.has(key)) {
    return pendingRequests.get(key)
  }

  const promise = geminiService.generateReplies(params)
  pendingRequests.set(key, promise)

  try {
    return await promise
  } finally {
    pendingRequests.delete(key)
  }
}
```

### 3. 流式响应（可选）

如需启用流式响应，修改配置：

```javascript
// config/api.config.js
ENABLE_STREAM: true
```

需要相应修改响应处理逻辑以支持 SSE (Server-Sent Events)。

---

## 📞 技术支持

如遇到问题，请检查：

1. **API文档:** `/doc/接口.txt`
2. **配置文件:** `/config/api.config.js`
3. **服务层代码:** `/services/gemini.service.js`

### 联系方式

- 项目地址: miniprogram
- API文档: doc/接口.txt
- 配置文件: .env

---

## 📝 更新日志

### v2.0.0 (当前版本)

**新增功能:**
- ✅ 迁移到 Chat 兼容 API 格式
- ✅ 支持 Bearer Token 认证
- ✅ 增加详细的错误日志
- ✅ 提升 token 限制到 4096
- ✅ 增加输入长度限制到 1000

**架构改进:**
- ✅ 重构服务层使用 messages 格式
- ✅ 优化响应解析逻辑
- ✅ 改进错误处理机制

**配置变更:**
- ✅ 新增 API_BASE_URL 配置
- ✅ 新增 CHAT_ENDPOINT 配置
- ✅ 新增 IMAGE_MODEL 配置
- ✅ 更新超时配置到 30 秒

---

## ⚠️ 注意事项

1. **API Key 安全性**
   - 不要将 API Key 提交到公开的代码仓库
   - 建议使用环境变量或云函数管理 API Key
   - 定期更换 API Key

2. **域名白名单**
   - 每月只能修改 5 次，请谨慎操作
   - 提交审核前确保已配置

3. **兼容性**
   - 确保微信基础库版本 >= 2.19.4
   - 测试不同版本的微信客户端

4. **成本控制**
   - 监控 API 调用次数
   - 设置合理的 max_tokens 限制
   - 考虑实现请求限流

---

✅ **迁移完成后，请进行全面测试确保所有功能正常！**
