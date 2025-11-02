# 环境配置说明

本文档说明如何配置小程序的环境变量和API密钥。

## 📋 .env 文件说明

`.env` 文件包含了 API 的核心配置信息：

```bash
# API 服务器地址
modelapi=https://apipro.maynor1024.live

# 使用的模型名称
model=gemini2.5pro

# API 密钥
modelkey=sk-mHoivVG3cLMe7IJp4QBoGnu6tVD5blMMEjveFTlL6Xud9c4K
```

### 配置项说明

| 配置项 | 说明 | 示例值 |
|--------|------|--------|
| `modelapi` | API 服务器基础地址 | `https://apipro.maynor1024.live` |
| `model` | 默认使用的模型名称 | `gemini2.5pro` |
| `modelkey` | API 访问密钥 | `sk-xxx...` |

## 🔧 配置步骤

### 1. 获取 API 密钥

如需更换 API 密钥：

1. 联系 API 服务提供商获取新密钥
2. 确保密钥格式为 `sk-` 开头
3. 确认密钥对应的模型和权限

### 2. 更新配置文件

需要在两个地方更新配置：

#### A. 更新 .env 文件

```bash
# 1. 打开项目根目录下的 .env 文件
# 2. 修改对应的配置项
modelapi=你的API地址
model=你的模型名称
modelkey=你的API密钥
```

#### B. 更新 config/api.config.js

```javascript
const API_CONFIG = {
  API_BASE_URL: '你的API地址',
  API_KEY: '你的API密钥',
  DEFAULT_MODEL: '你的模型名称',
  // ...其他配置
}
```

### 3. 重启开发工具

配置更新后需要：

1. 关闭微信开发者工具
2. 重新打开项目
3. 编译运行

## 🔐 安全建议

### 密钥保护

⚠️ **重要提醒：**

1. **不要将包含真实密钥的 .env 文件提交到 Git**

   添加到 `.gitignore`：
   ```gitignore
   .env
   .env.local
   .env.*.local
   ```

2. **不要在公开代码中暴露密钥**

   如果需要分享代码，使用示例密钥：
   ```bash
   modelkey=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

3. **定期更换密钥**

   建议每月更换一次 API 密钥

4. **使用环境变量管理**

   生产环境建议使用微信云开发的环境变量功能

### 权限控制

- 确保 API 密钥只有必要的权限
- 监控 API 调用量，设置告警阈值
- 实施 IP 白名单（如 API 服务支持）

## 🌐 多环境配置

### 开发环境 vs 生产环境

创建多个配置文件：

```
.env.development    # 开发环境
.env.production     # 生产环境
.env.test          # 测试环境
```

在 `config/api.config.js` 中动态加载：

```javascript
// 示例：根据环境变量选择配置
const ENV = 'development' // 或 'production'

const CONFIG_MAP = {
  development: {
    API_BASE_URL: 'https://dev-api.example.com',
    API_KEY: 'sk-dev-key'
  },
  production: {
    API_BASE_URL: 'https://apipro.maynor1024.live',
    API_KEY: 'sk-prod-key'
  }
}

const API_CONFIG = {
  ...CONFIG_MAP[ENV],
  // 其他通用配置
}
```

## 🧪 验证配置

### 1. 使用测试工具

```javascript
// 在微信开发者工具控制台运行
const apiTest = require('./utils/api.test.js')
apiTest.testConfig()
```

### 2. 手动验证

检查配置是否正确：

```javascript
const API_CONFIG = require('./config/api.config.js')

console.log('API Base URL:', API_CONFIG.API_BASE_URL)
console.log('API Key (前10位):', API_CONFIG.API_KEY.substring(0, 10))
console.log('Model:', API_CONFIG.DEFAULT_MODEL)
```

### 3. 完整测试

运行完整的 API 测试套件：

```javascript
const apiTest = require('./utils/api.test.js')
apiTest.runTests()
```

## 📝 配置检查清单

在部署前，请确认：

- [ ] API 地址正确且可访问
- [ ] API 密钥有效且未过期
- [ ] 模型名称正确
- [ ] 微信公众平台已配置域名白名单
- [ ] .env 文件未被提交到版本控制
- [ ] 配置在开发工具中测试通过
- [ ] 配置在真机上测试通过

## 🔄 配置同步

如果团队协作，推荐的配置管理方式：

### 方式1：使用示例配置文件

```bash
# 提交示例配置
.env.example

# 团队成员复制并修改
cp .env.example .env
```

`.env.example` 内容：
```bash
modelapi=https://your-api-server.com
model=your-model-name
modelkey=sk-your-api-key-here
```

### 方式2：使用配置文档

创建 `CONFIG.md` 记录配置要求，但不包含真实密钥。

### 方式3：使用密钥管理服务

考虑使用：
- 微信云开发环境变量
- 第三方密钥管理服务（如 AWS Secrets Manager）
- 私有配置服务器

## ❓ 常见问题

### Q: 更新配置后不生效？

A: 尝试以下步骤：
1. 重启微信开发者工具
2. 清除缓存：详情 → 清除缓存 → 清除所有缓存
3. 重新编译项目

### Q: 如何知道当前使用的是哪个配置？

A: 在控制台运行：
```javascript
const API_CONFIG = require('./config/api.config.js')
console.log(API_CONFIG)
```

### Q: 密钥泄露了怎么办？

A: 立即执行：
1. 联系 API 服务商禁用旧密钥
2. 申请新密钥
3. 更新所有环境的配置
4. 审查代码确保未暴露密钥
5. 检查访问日志是否有异常

### Q: 可以在前端直接使用 .env 文件吗？

A: 小程序不直接支持 .env 文件。当前配置需要：
1. 手动在 `config/api.config.js` 中配置
2. 或使用云函数来管理敏感配置

## 📞 获取帮助

如遇配置问题：

1. 查看完整部署文档：`README_API_MIGRATION.md`
2. 运行测试工具诊断：`utils/api.test.js`
3. 检查 API 服务状态
4. 查看微信开发者工具控制台日志

---

**最后更新：** 2024年
**适用版本：** v2.0.0+
