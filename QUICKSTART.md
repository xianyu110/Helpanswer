# 快速开始指南

欢迎使用 AI 聊天回复助手！本指南将帮助你快速完成 API 迁移和测试。

## 🚀 5分钟快速上手

### 第一步：检查配置

打开 `config/api.config.js`，确认配置正确：

```javascript
{
  API_BASE_URL: 'https://apipro.maynor1024.live',      // ✓ API地址
  API_KEY: 'sk-mHoivVG3cLMe7IJp4QBoGnu6tVD5blMMEjveFTlL6Xud9c4K', // ✓ API密钥
  DEFAULT_MODEL: 'gemini2.5pro'                        // ✓ 模型名称
}
```

### 第二步：配置域名白名单（可选）

**开发阶段：**
1. 打开微信开发者工具
2. 点击右上角「详情」
3. 勾选「不校验合法域名...」

**生产阶段：**
1. 登录[微信公众平台](https://mp.weixin.qq.com)
2. 开发 → 开发设置 → 服务器域名
3. 添加 `https://apipro.maynor1024.live`

### 第三步：运行测试

在微信开发者工具的**控制台**中运行：

```javascript
const apiTest = require('./utils/api.test.js')
apiTest.runTests()
```

看到「🎉 所有测试通过！」即表示配置成功！

### 第四步：开始使用

编译运行小程序，在首页输入消息测试：

1. 输入消息：「你好」
2. 选择场景：「日常聊天」
3. 点击「生成回复」
4. 查看AI生成的回复建议

---

## ✅ 完整部署清单

### 开发环境部署

- [ ] 克隆项目到本地
- [ ] 用微信开发者工具打开项目
- [ ] 检查 `config/api.config.js` 配置
- [ ] 关闭域名校验（详情 → 本地设置）
- [ ] 运行测试：`apiTest.runTests()`
- [ ] 编译运行，测试基本功能
- [ ] 查看控制台确认无报错

### 生产环境部署

- [ ] 确认 API Key 有效
- [ ] 配置微信公众平台域名白名单
- [ ] 真机扫码测试
- [ ] 测试各个场景功能
- [ ] 提交审核

---

## 🧪 测试命令速查

```javascript
// 1. 完整测试套件
const apiTest = require('./utils/api.test.js')
apiTest.runTests()

// 2. 仅测试配置
apiTest.testConfig()

// 3. 仅测试连接
apiTest.testConnection()

// 4. 查看当前配置
const API_CONFIG = require('./config/api.config.js')
console.log(API_CONFIG)

// 5. 测试单次生成
const geminiService = require('./services/gemini.service.js')
geminiService.generateReplies({
  message: '你好',
  scenarioId: 'general'
}).then(console.log).catch(console.error)
```

---

## 🐛 常见问题快速解决

### ❌ 问题：网络请求失败

**症状：** 显示「网络请求失败，请检查网络连接」

**解决方案：**
```javascript
// 1. 检查域名校验是否关闭（开发阶段）
// 详情 → 本地设置 → 勾选「不校验合法域名...」

// 2. 检查网络连接
// 确保开发工具和手机有网络

// 3. 测试 API 可访问性
// 在浏览器访问: https://apipro.maynor1024.live
```

### ❌ 问题：401 Unauthorized

**症状：** 「API 请求失败: 401」

**解决方案：**
```javascript
// 检查 API Key 是否正确
const API_CONFIG = require('./config/api.config.js')
console.log('API Key:', API_CONFIG.API_KEY)

// 确认格式正确：
// - 以 'sk-' 开头
// - 长度正确
// - 未过期
```

### ❌ 问题：解析响应失败

**症状：** 「解析 API 响应失败」

**解决方案：**
```javascript
// 查看原始响应
// 在 services/gemini.service.js 的 _callChatAPI 方法中
// 已有日志: console.log('API响应:', res)

// 检查响应格式是否符合预期：
// res.data.choices[0].message.content
```

### ❌ 问题：超时错误

**症状：** 「请求超时，请稍后重试」

**解决方案：**
```javascript
// 增加超时时间（config/api.config.js）
REQUEST_TIMEOUT: 60000  // 改为60秒

// 或检查网络速度
// 尝试减少 max_tokens
```

---

## 📖 详细文档导航

| 文档 | 内容 | 适用场景 |
|------|------|----------|
| [README_API_MIGRATION.md](README_API_MIGRATION.md) | API迁移完整指南 | 了解迁移细节 |
| [ENV_CONFIG.md](ENV_CONFIG.md) | 环境配置说明 | 配置API密钥 |
| [ARCHITECTURE.md](ARCHITECTURE.md) | 架构设计文档 | 深入理解架构 |
| [doc/接口.txt](doc/接口.txt) | 原始API文档 | API接口详情 |

---

## 💬 获取帮助

**遇到问题？** 按以下顺序排查：

1. **查看控制台日志** - 最直接的错误信息
2. **运行测试工具** - `apiTest.runTests()`
3. **查看相关文档** - 本项目包含完整文档
4. **检查API服务** - 确认服务可用
5. **联系技术支持** - 提供详细错误日志

---

## 🎯 下一步

✅ API配置完成后，你可以：

- **自定义场景** - 修改 `config/scenarios.config.js`
- **优化提示词** - 调整生成逻辑
- **添加新功能** - 扩展服务层
- **性能优化** - 实施缓存策略
- **数据分析** - 收集使用数据

---

## 🌟 项目亮点

- ✅ **标准化API** - OpenAI Chat 兼容格式
- ✅ **完善文档** - 4个详细文档 + 测试工具
- ✅ **易于扩展** - 模块化架构设计
- ✅ **错误处理** - 详细的错误提示
- ✅ **开发友好** - 完整的测试套件

---

**准备好了吗？** 现在就开始你的AI聊天助手之旅吧！ 🚀

如有任何问题，请参考详细文档或查看代码注释。祝你使用愉快！
