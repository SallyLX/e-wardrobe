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
│   │   ├── outfit/           # 搭配推荐
│   │   ├── outfit-record/    # 【v0.4.0】记录穿搭
│   │   ├── outfit-detail/    # 【v0.4.0】搭配详情
│   │   ├── calendar/         # 【v0.4.0】日历视图
│   │   └── stats/            # 【v0.4.0】穿着统计
│   ├── components/           # 公共组件
│   │   ├── clothes-picker/   # 【v0.4.0】单品选择器
│   │   ├── outfit-card/      # 【v0.4.0】搭配卡片
│   │   ├── calendar-grid/    # 【v0.4.0】日历网格
│   │   └── stat-item/        # 【v0.4.0】统计项
│   ├── utils/                # 工具函数
│   └── app.js/json/wxss
├── cloudfunctions/           # 云函数
│   ├── wardrobe/             # 衣物 CRUD
│   ├── weather/              # 天气查询
│   ├── ai-recognize/         # AI 识别（v0.3.0）
│   ├── outfit/               # 【v0.4.0】搭配记录
│   └── stats/                # 【v0.4.0】穿着统计
└── database/                 # 数据库设计
```

### 2.1 v0.4.0 新增页面详细说明

#### `pages/outfit-record/` - 记录穿搭页

**功能**：创建和编辑搭配记录

**页面结构**：
```
outfit-record/
├── outfit-record.js          # 页面逻辑
├── outfit-record.json        # 页面配置
├── outfit-record.wxml        # 页面结构
└── outfit-record.wxss        # 页面样式
```

**核心功能**：
- 日期选择器（默认今日）
- 单品选择器（支持多选）
- 单品组合展示区（支持删除、排序）
- 备注输入框（可选，最多 100 字）
- 场合/心情标签选择
- 保存/取消按钮

**数据流**：
```
onLoad → 加载已有搭配（编辑模式）或初始化空记录
选择单品 → 调用 clothes-picker 组件 → 更新 items 列表
保存 → 调用 outfit 云函数 create/update → 返回上一页
```

---

#### `pages/outfit-detail/` - 搭配详情页

**功能**：查看搭配详情，支持编辑、删除、复用

**页面结构**：
```
outfit-detail/
├── outfit-detail.js
├── outfit-detail.json
├── outfit-detail.wxml
└── outfit-detail.wxss
```

**核心功能**：
- 搭配日期和天气信息展示
- 单品列表（点击可跳转单品详情）
- 备注和标签展示
- 操作按钮：编辑、删除、复用、收藏
- 来源信息（如果是复用的搭配）

**交互流程**：
```
点击复用 → 确认弹窗 → 创建今日搭配 → 跳转编辑页
点击编辑 → 跳转 outfit-record 页（编辑模式）
长按删除 → 确认弹窗 → 删除 → 返回上一页
```

---

#### `pages/calendar/` - 日历视图页

**功能**：以日历形式展示穿搭历史

**页面结构**：
```
calendar/
├── calendar.js
├── calendar.json
├── calendar.wxml
└── calendar.wxss
```

**核心功能**：
- 月份切换（左右滑动或点击）
- 日历网格渲染（使用 calendar-grid 组件）
- 有记录日期显示缩略图
- 点击日期：有记录跳详情，无记录跳创建
- 长按日期：快捷菜单（复用/编辑/删除）

**性能优化**：
- 分月懒加载数据
- 缩略图预加载相邻月份
- 虚拟列表渲染日历网格

**数据缓存策略**：
```javascript
// 本地缓存结构
{
  calendarCache: {
    '2026-03': {
      data: [...],      // 当月数据
      fetchedAt: 1710123456789
    }
  }
}
// 缓存有效期：1 小时
```

---

#### `pages/stats/` - 穿着统计页

**功能**：展示单品穿着频率统计

**页面结构**：
```
stats/
├── stats.js
├── stats.json
├── stats.wxml
└── stats.wxss
```

**核心功能**：
- 时间范围筛选（本周/本月/本季/全部）
- 高频单品区（火焰图标，展示 TOP 3）
- 冷门单品区（雪花图标，展示未穿或低频）
- 全部单品列表（按穿着次数排序）
- 点击单品查看穿着时间线

**统计逻辑**：
```javascript
// 高频判定
isHotItem = recentWearCount(7 days) >= 3

// 冷门判定
isColdItem = daysSinceLastWear >= 30

// 排序规则
sortBy = wearCount DESC, lastWearDate DESC
```

---

### 2.2 v0.4.0 新增组件说明

#### `components/clothes-picker/` - 单品选择器

**功能**：多选单品组件，支持分类筛选和搜索

**Props**：
| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| selectedIds | Array | [] | 已选中的单品 ID |
| maxSelect | Number | 10 | 最大可选数量 |
| category | String | '' | 筛选分类 |

**Events**：
| 事件 | 参数 | 说明 |
|------|------|------|
| change | { added, removed, selected } | 选择变化 |
| confirm | { selectedIds } | 确认选择 |

---

#### `components/outfit-card/` - 搭配卡片

**功能**：展示搭配概览，用于列表和日历

**Props**：
| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| outfit | Object | - | 搭配数据 |
| mode | String | 'list' | 展示模式：list/calendar |
| showDate | Boolean | true | 是否显示日期 |

**Slots**：
- `actions`：操作按钮区域（复用、收藏等）

---

#### `components/calendar-grid/` - 日历网格

**功能**：渲染日历网格，支持自定义日期内容

**Props**：
| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| yearMonth | String | 当前月 | 显示月份 (YYYY-MM) |
| records | Array | [] | 搭配记录数据 |
| today | String | 今日 | 今日日期标记 |

**Events**：
| 事件 | 参数 | 说明 |
|------|------|------|
| dateClick | { date, record } | 点击日期 |
| dateLongPress | { date, record } | 长按日期 |
| monthChange | { yearMonth } | 切换月份 |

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

### 搭配表 `outfits`（v0.4.0 扩展设计）

**设计思路**：v0.4.0 以"穿搭记忆"为核心，outfits 表从简单的搭配记录扩展为完整的穿搭历史系统。

```javascript
{
  _id: String,                    // 主键
  userId: String,                  // 用户 OpenID
  date: String,                    // 穿搭日期 (YYYY-MM-DD)，支持同一天多条记录
  clothesIds: [String],            // 衣物 ID 列表（关联 clothes 表）
  clothesSnapshot: [{              // 单品快照（冗余设计，避免衣物删除后数据丢失）
    clothesId: String,             // 原衣物 ID
    name: String,                  // 衣物名称
    category: String,              // 分类
    subCategory: String,           // 子分类
    color: String,                 // 颜色
    imageId: String,               // 图片 fileID
    thumbnailUrl: String           // 缩略图 URL（日历视图优化）
  }],
  occasion: String,                // 场合：daily/work/date/party/travel
  weather: {                       // 当日天气快照
    temperature: Number,           // 温度
    condition: String,             // 天气状况：sunny/cloudy/rainy/snowy
    humidity: Number               // 湿度
  },
  note: String,                    // 备注（最多 100 字）
  tags: [String],                  // 标签：['正式','休闲','约会']
  mood: String,                    // 心情：happy/confident/comfortable
  isFavorite: Boolean,             // 是否收藏
  wearCount: Number,               // 冗余字段：该搭配被穿着次数
  sourceOutfitId: String,          // 来源搭配 ID（复用时记录来源）
  createdAt: Date,                 // 创建时间
  updatedAt: Date                  // 更新时间
}

// 索引设计
db.outfits.createIndex({ userId: 1, date: -1 })        // 按日期查询
db.outfits.createIndex({ userId: 1, createdAt: -1 })   // 按时间排序
db.outfits.createIndex({ userId: 1, "clothesSnapshot.clothesId": 1 })  // 穿着统计查询
db.outfits.createIndex({ userId: 1, isFavorite: 1 })   // 收藏筛选
```

**数据冗余策略**：
- `clothesSnapshot` 冗余存储单品信息，确保衣物删除/修改后历史记录完整
- `weather` 冗余存储天气，支持"当时穿了什么"的场景回忆
- `thumbnailUrl` 冗余缩略图，优化日历视图加载性能

### 穿着统计缓存表 `wear_stats`

```javascript
{
  _id: String,                    // 格式：{userId}_{clothesId}
  userId: String,                  // 用户 OpenID
  clothesId: String,               // 衣物 ID
  totalWearCount: Number,          // 总穿着次数
  weeklyWearCount: Number,         // 本周穿着次数
  monthlyWearCount: Number,        // 本月穿着次数
  lastWearDate: String,            // 最后穿着日期
  wearDates: [String],             // 穿着日期列表（最近 30 天）
  isHotItem: Boolean,              // 是否高频单品（近 7 天穿 3 次+）
  isColdItem: Boolean,             // 是否冷门单品（30 天未穿）
  updatedAt: Date                  // 更新时间
}

// 索引设计
db.wear_stats.createIndex({ userId: 1, totalWearCount: -1 })  // 排序查询
db.wear_stats.createIndex({ userId: 1, isHotItem: 1 })        // 高频筛选
db.wear_stats.createIndex({ userId: 1, isColdItem: 1 })       // 冷门筛选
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

---

## 4.2 v0.4.0 API 接口设计

### 搭配记录云函数 `outfit`

| Action | 方法 | 描述 | 参数 |
|--------|------|------|------|
| `create` | POST | 创建搭配记录 | `{ date, clothesIds, occasion?, note?, tags? }` |
| `get` | GET | 获取搭配详情 | `{ outfitId }` |
| `update` | PUT | 更新搭配记录 | `{ outfitId, clothesIds?, note?, tags? }` |
| `delete` | DELETE | 删除搭配记录 | `{ outfitId }` |
| `list` | GET | 查询搭配列表 | `{ startDate?, endDate?, limit?, offset? }` |
| `getByDate` | GET | 获取指定日期搭配 | `{ date }` |
| `reuse` | POST | 复用历史搭配 | `{ sourceOutfitId, targetDate? }` |
| `toggleFavorite` | PUT | 收藏/取消收藏 | `{ outfitId, isFavorite }` |

#### 接口详情

**创建搭配记录**
```javascript
// 请求
wx.cloud.callFunction({
  name: 'outfit',
  data: {
    action: 'create',
    date: '2026-03-17',
    clothesIds: ['clothes_001', 'clothes_002', 'clothes_003'],
    occasion: 'work',
    note: '今天见客户',
    tags: ['正式', '商务']
  }
})

// 响应
{
  code: 0,
  data: {
    outfitId: 'outfit_xxx',
    date: '2026-03-17',
    clothesCount: 3,
    createdAt: '2026-03-17T08:30:00+08:00'
  }
}
```

**复用历史搭配**
```javascript
// 请求
wx.cloud.callFunction({
  name: 'outfit',
  data: {
    action: 'reuse',
    sourceOutfitId: 'outfit_yyy',
    targetDate: '2026-03-18'  // 可选，默认今日
  }
})

// 响应
{
  code: 0,
  data: {
    outfitId: 'outfit_zzz',      // 新创建的搭配 ID
    sourceOutfitId: 'outfit_yyy',
    reused: true
  }
}
```

**获取日历数据**
```javascript
// 请求
wx.cloud.callFunction({
  name: 'outfit',
  data: {
    action: 'getCalendar',
    yearMonth: '2026-03'  // YYYY-MM 格式
  }
})

// 响应
{
  code: 0,
  data: {
    yearMonth: '2026-03',
    days: [
      { date: '2026-03-01', hasOutfit: false },
      { date: '2026-03-08', hasOutfit: true, outfitId: 'outfit_001', thumbnail: 'cloud://...' },
      { date: '2026-03-17', hasOutfit: true, outfitId: 'outfit_002', thumbnail: 'cloud://...' }
    ],
    totalCount: 12
  }
}
```

### 统计云函数 `stats`

| Action | 方法 | 描述 | 参数 |
|--------|------|------|------|
| `getWearStats` | GET | 获取穿着统计 | `{ timeRange?, sortBy? }` |
| `getHotItems` | GET | 获取高频单品 | `{ limit? }` |
| `getColdItems` | GET | 获取冷门单品 | `{ days? }` |
| `getClothesTimeline` | GET | 获取单品穿着时间线 | `{ clothesId }` |

#### 统计接口详情

**获取穿着统计**
```javascript
// 请求
wx.cloud.callFunction({
  name: 'stats',
  data: {
    action: 'getWearStats',
    timeRange: 'month',  // week/month/season/all
    sortBy: 'count_desc'  // count_asc/count_desc/last_wear
  }
})

// 响应
{
  code: 0,
  data: {
    timeRange: 'month',
    items: [
      {
        clothesId: 'clothes_001',
        name: '白色T恤',
        category: 'top',
        imageId: 'cloud://...',
        wearCount: 12,
        lastWearDate: '2026-03-15',
        isHot: true,
        isCold: false
      },
      // ...
    ],
    totalItems: 45,
    hotItemCount: 3,
    coldItemCount: 8
  }
}
```

**获取单品穿着时间线**
```javascript
// 请求
wx.cloud.callFunction({
  name: 'stats',
  data: {
    action: 'getClothesTimeline',
    clothesId: 'clothes_001'
  }
})

// 响应
{
  code: 0,
  data: {
    clothesId: 'clothes_001',
    name: '白色T恤',
    totalWearCount: 12,
    timeline: [
      { date: '2026-03-15', outfitId: 'outfit_xxx', occasion: 'daily' },
      { date: '2026-03-12', outfitId: 'outfit_yyy', occasion: 'work' },
      // ...
    ]
  }
}
```

### 定时任务

| 任务 | 频率 | 说明 |
|------|------|------|
| `updateWearStats` | 每日 00:30 | 更新穿着统计数据缓存 |
| `checkColdItems` | 每周一 08:00 | 检查并标记冷门单品 |
| `cleanupSnapshots` | 每月 1 日 | 清理过期的单品快照数据 |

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
- v0.4.0：搭配记录与历史回顾（穿搭记忆、日历视图、穿着统计）

---

## 9. v0.4.0 技术要点总结

### 核心设计决策

| 决策点 | 方案 | 理由 |
|--------|------|------|
| 单品数据冗余 | `clothesSnapshot` 存储快照 | 避免衣物删除后历史记录丢失 |
| 统计数据缓存 | `wear_stats` 表 + 定时任务 | 避免实时计算，提升查询性能 |
| 日历缩略图 | 生成小尺寸缩略图 + CDN | 优化日历加载性能 |
| 复用逻辑 | 创建新记录 + 关联来源 | 保留独立历史，支持追溯 |

### 性能关键指标

| 场景 | 目标 | 实现方式 |
|------|------|---------|
| 日历加载 | < 1s | 分月懒加载 + 缩略图预加载 |
| 统计查询 | < 1s | 缓存表 + 定时预计算 |
| 创建记录 | < 500ms | 异步更新统计 |
| 复用操作 | < 500ms | 直接复制数据 |

### 数据一致性策略

1. **创建搭配时**：同步写入 outfits 表，异步更新 wear_stats
2. **删除搭配时**：标记删除，定时任务清理关联数据
3. **修改衣物时**：不影响历史快照，新搭配使用新数据
4. **删除衣物时**：保留快照数据，标记 clothesId 为 null

### 扩展性考虑

- `outfits` 表预留 `mood`、`tags` 字段，支持后续个性化推荐
- `weather` 结构化存储，支持天气相关的穿搭分析
- `sourceOutfitId` 支持复用链追溯，为推荐算法提供数据