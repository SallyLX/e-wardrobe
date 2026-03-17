# 电子衣橱 v0.4.0

一款帮助你智能管理衣物的小程序，支持 AI 拍照识别和穿搭记录。

## 功能特点

### v0.4.0 新功能 ✨
- **搭配记录**：记录每日穿搭组合
  - 👗 选择多件单品组成搭配
  - 📝 添加备注和场合标签
  - 📅 自动关联日期

- **日历视图**：以日历形式查看穿搭历史
  - 📆 月视图展示，支持切换
  - 🖼️ 有记录日期显示缩略图
  - 👆 点击查看搭配详情
  - ⏱️ 长按快捷操作（复用/编辑/删除）

- **穿着统计**：单品穿着频率分析
  - 📊 时间范围筛选（本周/本月/本季/全部）
  - 🔥 高频单品 TOP 5
  - ❄️ 冷门单品提醒（30天未穿）
  - 📈 全部单品穿着频率

- **快速复用**：一键应用历史搭配
  - 日历详情页复用按钮
  - 长按日期快捷复用
  - 复用后可编辑修改

### v0.3.0 功能
- **AI 拍照识别**：拍照后自动识别衣物信息
  - 📷 一键拍照识别
  - 🤖 自动识别品类（上衣/裤子/外套等）
  - 🎨 自动识别颜色
  - 🌤️ 自动推荐适用季节
  - 📊 显示识别置信度

- **智能填充表单**
  - 一键应用识别结果
  - 支持手动调整

### v0.2.0 功能
- ✅ 手动录入衣物
- ✅ 图片上传
- ✅ 颜色选择器
- ✅ 季节和类型分类
- ✅ 本地数据存储

## 技术栈

- 微信小程序原生开发
- 微信云开发（预留）
- AI 图像识别（模拟 API）

## 目录结构

```
e-wardrobe/
├── pages/
│   ├── home/          # 首页
│   ├── wardrobe/      # 衣橱页
│   ├── add/           # 录入页
│   ├── detail/        # 详情页
│   ├── mine/          # 我的页
│   ├── outfit-record/ # 搭配记录页 ⭐v0.4.0
│   ├── calendar/      # 日历视图页 ⭐v0.4.0
│   └── stats/         # 穿着统计页 ⭐v0.4.0
├── components/
│   └── clothes-picker/  # 单品选择器 ⭐v0.4.0
├── utils/
│   ├── util.js        # 工具函数
│   ├── recommend.js   # 推荐算法
│   ├── weather.js     # 天气服务
│   └── imageRecognition.js  # AI 图像识别服务
├── cloudfunctions/
│   └── imageRecognize/  # 云函数（预留）
├── assets/
│   ├── icons/         # 图标资源
│   └── images/        # 图片资源
├── app.js             # 小程序入口
├── app.json           # 小程序配置
├── CHANGELOG.md       # 更新日志
└── README.md          # 项目说明
```

## 快速开始

1. 克隆项目到本地
2. 使用微信开发者工具打开项目
3. 在 `project.config.json` 中替换你的 AppID
4. 编译运行

## AI 识别接入指南

### 当前状态
v0.3.0 使用**模拟数据**，无需配置即可体验 AI 识别流程。

### 接入真实 API

#### 方案一：百度图像识别
```javascript
// utils/imageRecognition.js
const recognizeWithBaidu = async (imagePath, config) => {
  // 1. 获取 access_token
  const tokenUrl = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${config.apiKey}&client_secret=${config.secretKey}`
  const tokenRes = await request(tokenUrl)
  
  // 2. 调用图像识别 API
  const imageBase64 = await imageToBase64(imagePath)
  const apiUrl = `https://aip.baidubce.com/rest/2.0/image-classify/v2/advanced_general?access_token=${tokenRes.access_token}`
  const result = await request(apiUrl, { image: imageBase64 })
  
  // 3. 解析结果
  return parseBaiduResult(result)
}
```

#### 方案二：腾讯云图像识别
```javascript
// utils/imageRecognition.js
const recognizeWithTencent = async (imagePath, config) => {
  // 参考：https://cloud.tencent.com/document/product/865
  // 使用腾讯云图像分析 SDK
}
```

#### 方案三：阿里云图像识别
```javascript
// utils/imageRecognition.js
const recognizeWithAliyun = async (imagePath, config) => {
  // 参考：https://help.aliyun.com/product/143595.html
  // 使用阿里云视觉智能开放平台
}
```

### 配置方式
在 `app.js` 或创建 `config.js` 添加 API 配置：

```javascript
// config.js
module.exports = {
  imageRecognition: {
    provider: 'baidu', // baidu | tencent | aliyun
    apiKey: 'your-api-key',
    secretKey: 'your-secret-key'
  }
}
```

然后在 `utils/imageRecognition.js` 的 `recognizeWithRealAPI` 方法中启用真实 API：

```javascript
const recognizeWithRealAPI = async (imagePath, config) => {
  switch (config.provider) {
    case 'baidu':
      return recognizeWithBaidu(imagePath, config)
    case 'tencent':
      return recognizeWithTencent(imagePath, config)
    case 'aliyun':
      return recognizeWithAliyun(imagePath, config)
    default:
      return recognizeCloth(imagePath) // 模拟数据
  }
}
```

## 后续规划

- [ ] 接入真实 AI 识别 API
- [ ] 云开发集成（数据同步）
- [ ] 穿搭推荐算法优化
- [ ] 衣物分享功能
- [ ] AI 穿搭建议

## 版本历史

### v0.4.0 (2026-03-17)
- ✨ 搭配记录：记录每日穿搭组合
- ✨ 日历视图：以日历形式查看穿搭历史
- ✨ 穿着统计：单品穿着频率分析
- ✨ 快速复用：一键应用历史搭配
- 🐛 修复统计数据使用模拟数据问题
- 🐛 修复穿着次数编辑时重复增加问题

### v0.3.0 (2026-03-17)
- ✨ 新增 AI 拍照识别功能
- ✨ 智能填充表单
- 🎨 UI 优化

### v0.2.0 (2026-03-16)
- ✨ 衣物录入功能完善

### v0.1.0 (2026-03-15)
- 🎉 初始版本

---

**注意**: 
- 当前版本 AI 识别使用模拟数据，真实 API 需自行申请密钥
- 数据使用本地存储，后续将接入云开发实现数据同步