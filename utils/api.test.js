/**
 * API 测试工具
 * 用于测试新的 Chat 兼容 API 是否正常工作
 *
 * 使用方法：
 * 在微信开发者工具的控制台中运行：
 * const testAPI = require('./utils/api.test.js')
 * testAPI.runTests()
 */

const API_CONFIG = require('../config/api.config.js')

class APITester {
  constructor() {
    this.results = []
  }

  log(message, type = 'info') {
    const prefix = {
      info: 'ℹ️',
      success: '✅',
      error: '❌',
      warning: '⚠️'
    }[type] || 'ℹ️'

    console.log(`${prefix} ${message}`)
    this.results.push({ message, type, timestamp: new Date() })
  }

  /**
   * 测试 API 配置
   */
  testConfig() {
    this.log('===== 测试 API 配置 =====', 'info')

    const checks = [
      {
        name: 'API Base URL',
        value: API_CONFIG.API_BASE_URL,
        valid: !!API_CONFIG.API_BASE_URL
      },
      {
        name: 'API Key',
        value: API_CONFIG.API_KEY ? API_CONFIG.API_KEY.substring(0, 10) + '...' : 'undefined',
        valid: !!API_CONFIG.API_KEY && API_CONFIG.API_KEY.startsWith('sk-')
      },
      {
        name: 'Model',
        value: API_CONFIG.DEFAULT_MODEL,
        valid: !!API_CONFIG.DEFAULT_MODEL
      },
      {
        name: 'Endpoint',
        value: API_CONFIG.CHAT_ENDPOINT,
        valid: !!API_CONFIG.CHAT_ENDPOINT
      }
    ]

    let allValid = true
    checks.forEach(check => {
      if (check.valid) {
        this.log(`${check.name}: ${check.value}`, 'success')
      } else {
        this.log(`${check.name}: ${check.value} - 配置错误！`, 'error')
        allValid = false
      }
    })

    return allValid
  }

  /**
   * 测试基础 API 连接
   */
  async testAPIConnection() {
    this.log('===== 测试 API 连接 =====', 'info')

    const testMessage = {
      model: API_CONFIG.DEFAULT_MODEL,
      messages: [
        {
          role: 'user',
          content: '你好，这是一个测试消息，请回复"测试成功"'
        }
      ],
      max_tokens: 100,
      temperature: 0.7
    }

    return new Promise((resolve, reject) => {
      wx.request({
        url: `${API_CONFIG.API_BASE_URL}${API_CONFIG.CHAT_ENDPOINT}`,
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${API_CONFIG.API_KEY}`
        },
        data: testMessage,
        timeout: API_CONFIG.REQUEST_TIMEOUT,
        success: (res) => {
          this.log(`状态码: ${res.statusCode}`, res.statusCode === 200 ? 'success' : 'error')

          if (res.statusCode === 200) {
            if (res.data.choices && res.data.choices.length > 0) {
              this.log('API 响应正常', 'success')
              this.log(`返回内容: ${res.data.choices[0].message?.content?.substring(0, 100)}...`, 'info')

              if (res.data.usage) {
                this.log(`Token 使用: ${JSON.stringify(res.data.usage)}`, 'info')
              }

              resolve(true)
            } else {
              this.log('API 响应格式异常', 'error')
              this.log(`完整响应: ${JSON.stringify(res.data)}`, 'info')
              resolve(false)
            }
          } else {
            this.log(`API 请求失败: ${JSON.stringify(res.data)}`, 'error')
            resolve(false)
          }
        },
        fail: (error) => {
          this.log(`网络请求失败: ${JSON.stringify(error)}`, 'error')
          resolve(false)
        }
      })
    })
  }

  /**
   * 测试服务层集成
   */
  async testServiceIntegration() {
    this.log('===== 测试服务层集成 =====', 'info')

    try {
      const geminiService = require('../services/gemini.service.js')

      const result = await geminiService.generateReplies({
        message: '早上好',
        scenarioId: 'general'
      })

      if (result && Array.isArray(result) && result.length > 0) {
        this.log('服务层集成正常', 'success')
        this.log(`生成了 ${result.length} 个回复建议`, 'info')
        result.forEach((reply, index) => {
          this.log(`回复 ${index + 1}: ${reply.content.substring(0, 50)}... (${reply.toneStyle}, 情商:${reply.eqScore})`, 'info')
        })
        return true
      } else {
        this.log('服务层返回数据格式异常', 'error')
        return false
      }
    } catch (error) {
      this.log(`服务层测试失败: ${error.message}`, 'error')
      return false
    }
  }

  /**
   * 测试错误处理
   */
  async testErrorHandling() {
    this.log('===== 测试错误处理 =====', 'info')

    // 测试空消息
    try {
      const geminiService = require('../services/gemini.service.js')
      await geminiService.generateReplies({ message: '' })
      this.log('空消息验证失败', 'error')
      return false
    } catch (error) {
      this.log(`空消息正确抛出错误: ${error.message}`, 'success')
    }

    // 测试超长消息
    try {
      const geminiService = require('../services/gemini.service.js')
      const longMessage = 'x'.repeat(API_CONFIG.MAX_INPUT_LENGTH + 100)
      await geminiService.generateReplies({ message: longMessage })
      this.log('超长消息验证失败', 'error')
      return false
    } catch (error) {
      this.log(`超长消息正确抛出错误: ${error.message}`, 'success')
    }

    return true
  }

  /**
   * 运行所有测试
   */
  async runAllTests() {
    this.log('========================================', 'info')
    this.log('开始 API 测试', 'info')
    this.log('========================================', 'info')

    const configOk = this.testConfig()
    if (!configOk) {
      this.log('配置测试失败，请检查配置后重试', 'error')
      return
    }

    this.log('', 'info')
    const connectionOk = await this.testAPIConnection()

    this.log('', 'info')
    const serviceOk = await this.testServiceIntegration()

    this.log('', 'info')
    const errorHandlingOk = await this.testErrorHandling()

    this.log('', 'info')
    this.log('========================================', 'info')
    this.log('测试总结', 'info')
    this.log('========================================', 'info')
    this.log(`配置检查: ${configOk ? '通过' : '失败'}`, configOk ? 'success' : 'error')
    this.log(`API连接: ${connectionOk ? '通过' : '失败'}`, connectionOk ? 'success' : 'error')
    this.log(`服务集成: ${serviceOk ? '通过' : '失败'}`, serviceOk ? 'success' : 'error')
    this.log(`错误处理: ${errorHandlingOk ? '通过' : '失败'}`, errorHandlingOk ? 'success' : 'error')

    const allPassed = configOk && connectionOk && serviceOk && errorHandlingOk
    this.log('', 'info')
    if (allPassed) {
      this.log('🎉 所有测试通过！API 集成成功！', 'success')
    } else {
      this.log('⚠️  部分测试失败，请查看上方日志进行排查', 'warning')
    }

    return {
      passed: allPassed,
      results: this.results
    }
  }
}

// 导出测试函数
module.exports = {
  /**
   * 快速测试入口
   */
  async runTests() {
    const tester = new APITester()
    return await tester.runAllTests()
  },

  /**
   * 单独测试配置
   */
  testConfig() {
    const tester = new APITester()
    return tester.testConfig()
  },

  /**
   * 单独测试连接
   */
  async testConnection() {
    const tester = new APITester()
    return await tester.testAPIConnection()
  },

  /**
   * 获取测试器实例
   */
  createTester() {
    return new APITester()
  }
}
