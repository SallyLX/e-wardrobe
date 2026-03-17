# 百度 AI 图像识别配置指南

## 📋 概述

本项目使用百度 AI 图像识别 API，通过微信云函数安全调用，避免在前端暴露 API 密钥。

## 🔧 配置步骤

### 1. 开通百度 AI 服务

1. 访问 [百度 AI 开放平台](https://ai.baidu.com/)
2. 创建应用，获取：
   - API Key
   - Secret Key

### 2. 开通微信云开发

1. 在微信开发者工具中，点击「云开发」按钮
2. 创建云开发环境（如果没有）
3. 记录环境 ID（类似 `cloud1-xxx`）

### 3. 配置云环境变量

在云开发控制台：

1. 进入「设置」→「环境变量」
2. 添加以下变量：

| 变量名 | 值 |
|--------|-----|
| `BAIDU_API_KEY` | 你的百度 API Key |
| `BAIDU_SECRET_KEY` | 你的百度 Secret Key |

⚠️ **安全提示**：不要将密钥硬编码在代码中！

### 4. 部署云函数

1. 在微信开发者工具中，右键点击 `cloudfunctions/imageRecognize` 目录
2. 选择「上传并部署：云端安装依赖」
3. 等待部署完成

### 5. 更新 app.js

将 `app.js` 中的云环境 ID 改为你的实际环境 ID：

```javascript
const cloudEnvId = 'cloud1-xxx' // 替换为你的环境 ID
```

## 📁 文件结构

```
cloudfunctions/
└── imageRecognize/
    ├── index.js        # 云函数主代码
    └── package.json    # 依赖配置

utils/
└── imageRecognition.js # 前端调用封装
```

## 🚀 使用方法

```javascript
const imageRecognition = require('../../utils/imageRecognition')

// 综合识别（推荐）
const result = await imageRecognition.recognizeCloth(imagePath)
// result.data: { type, color, colorName, season, confidence }

// 仅识别颜色
const colorResult = await imageRecognition.recognizeColor(imagePath)

// 仅识别类型
const typeResult = await imageRecognition.recognizeType(imagePath)
```

## 🔄 降级策略

如果云函数调用失败（未部署、环境变量未配置等），会自动降级到模拟数据，确保功能可用。

## 🛠️ 调试技巧

### 查看云函数日志

在云开发控制台 → 云函数 → 日志 中查看调用日志。

### 本地调试

在微信开发者工具中，可以本地调试云函数：

1. 右键点击云函数目录
2. 选择「开启云函数本地调试」

### 常见错误

| 错误 | 原因 | 解决方案 |
|------|------|----------|
| `MISSING_CREDENTIALS` | 环境变量未配置 | 在云开发控制台配置环境变量 |
| `云函数调用失败` | 云函数未部署 | 上传并部署云函数 |
| `获取 access_token 失败` | API Key 或 Secret Key 错误 | 检查百度 AI 控制台 |

## 📊 API 配额

百度 AI 图像识别免费额度：
- 通用物体识别：500 次/天
- 颜色识别：500 次/天

如需更多额度，请在百度 AI 控制台购买。

## 🔐 安全最佳实践

1. ✅ API 密钥存储在云环境变量中
2. ✅ 前端代码不包含任何密钥
3. ✅ 通过云函数中转调用外部 API
4. ✅ 敏感操作在服务端执行

## 📝 更新日志

### v0.4.0 (2026-03-17)
- 集成百度 AI 图像识别真实 API
- 实现云函数安全调用
- 添加颜色识别、品类识别独立接口
- 添加自动降级策略