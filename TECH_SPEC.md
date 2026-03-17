# 微信小程序电子衣橱技术规格文档

## 1. 技术选型

| 层级 | 技术栈 | 选型理由 |
|------|--------|----------|
| 前端 | 微信小程序原生 | 无跨框架开销，体积小，API 调用直接 |
| 后端 | 微信云开发 | 免运维、免鉴权、天然集成微信生态 |
| 数据库 | 云数据库（MongoDB 兼容） | 灵活 Schema，适合衣物属性多变场景 |
| 存储 | 云存储 | 图片存储+CDN 加速 |
| AI | 百度图像识别 API（v0.3.0+） | 成熟稳定，服饰识别准确率高 |

## 2. 项目结构

```
wardrobe/
├── miniprogram/              # 小程序前端
│   ├── pages/
│   │   ├── index/            # 首页-衣橱概览
│   │   ├── add/              # 添加衣物
│   │   ├── detail/           # 衣物详情
│   │   └── outfit/           # 搭配推荐
│   ├── components/           # 公共组件
│   ├── utils/                # 工具函数
│   └── app.js/json/wxss
├── cloudfunctions/           # 云函数
│   ├── wardrobe/             # 衣物 CRUD
│   ├── weather/              # 天气查询
│   └── ai-recognize/         # AI 识别（v0.3.0）
└── database/                 # 数据库设计
```

## 3. 数据结构设计

### 衣物表 `clothes`
```javascript
{
  _id: String,           // 主键
  userId: String,        // 用户 OpenID
  name: String,          // 衣物名称
  category: String,      // 分类：top/bottom/shoes/accessory
  subCategory: String,   // 子类：T恤/衬衫/牛仔裤等
  color: String,         // 颜色
  season: [String],      // 适用季节 ['spring','summer']
  brand: String,         // 品牌（可选）
  imageId: String,       // 云存储 fileID
  tags: [String],        // 标签 ['正式','休闲']
  wearCount: Number,     // 穿着次数
  purchaseDate: Date,    // 购买日期
  createdAt: Date,
  updatedAt: Date
}
```

### 搭配表 `outfits`
```javascript
{
  _id: String,
  userId: String,
  clothesIds: [String],  // 衣物 ID 列表
  occasion: String,      // 场合：日常/工作/约会
  weather: String,       // 适用天气
  createdAt: Date
}
```

## 4. API 设计

### 云函数接口

| 函数名 | 方法 | 描述 |
|--------|------|------|
| wardrobe | `add` | 添加衣物 |
| wardrobe | `list` | 查询衣物列表（支持分类筛选） |
| wardrobe | `update` | 更新衣物信息 |
| wardrobe | `delete` | 删除衣物 |
| weather | `get` | 获取天气数据 |
| ai-recognize | `detect` | AI 识别衣物信息 |

### 请求示例
```javascript
// 添加衣物
wx.cloud.callFunction({
  name: 'wardrobe',
  data: { action: 'add', clothes: {...} }
})

// 查询衣物
wx.cloud.callFunction({
  name: 'wardrobe',
  data: { action: 'list', category: 'top', season: 'summer' }
})
```

## 5. 关键流程

### 添加衣物流程
1. 用户选择拍照/相册上传图片
2. 图片压缩至 500KB 以内
3. 上传云存储获取 fileID
4. 填写分类、颜色、季节等信息
5. 调用云函数保存至数据库
6. 更新本地缓存

### 天气推荐流程
1. 获取用户地理位置
2. 调用天气 API 获取温度、天气
3. 根据温度筛选适合的衣物
4. 按穿着频率排序推荐
5. 生成搭配建议

## 6. 性能优化

| 优化项 | 策略 |
|--------|------|
| 图片加载 | 懒加载 + 缩略图 + CDN |
| 列表渲染 | 虚拟列表，分页加载（20条/页） |
| 数据缓存 | 本地 Storage 缓存分类数据 |
| 云函数 | 冷启动预热，代码包 < 1MB |
| 数据库 | 建立复合索引 `(userId, category)` |

## 7. 安全设计

- **用户隔离**：所有查询强制 `userId` 过滤
- **权限校验**：云函数验证 OpenID 与数据归属
- **敏感信息**：天气 API Key 存储在云函数环境变量
- **图片安全**：上传前进行内容安全检测
- **数据校验**：云函数入参校验（Joi Schema）

## 8. 测试策略

| 测试类型 | 范围 | 工具 |
|----------|------|------|
| 单元测试 | 工具函数、数据校验 | Jest |
| 云函数测试 | 接口逻辑、权限校验 | 云开发 CLI |
| 小程序测试 | 页面交互、数据流 | 微信开发者工具 |
| 压力测试 | 并发上传、列表查询 | 云开发监控 |

### 测试覆盖目标
- 核心业务逻辑覆盖率 > 80%
- 边界场景：空数据、网络异常、权限校验

---

**版本规划**
- v0.1.0：基础 CRUD + 分类管理
- v0.2.0：衣橱可视化 + 天气推荐
- v0.3.0：AI 拍照识别（需接入百度 API）