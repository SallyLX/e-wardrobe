# Bug 报告 - v0.3.0 验收问题

**报告日期**：2026-03-17  
**测试工程师**：AI 测试工程师  
**版本**：v0.3.0  
**严重程度**：P2（需修复）

---

## 问题 1：关于我们文案过时

### 基本信息
| 项目 | 内容 |
|------|------|
| 位置 | 我的 → 关于我们 |
| 文件 | `pages/mine/mine.js` 第 92-96 行 |
| 严重程度 | P2（功能缺陷） |
| 影响范围 | 用户体验、品牌形象 |

### 问题描述
点击"关于我们"后显示的文案与当前版本不符：

**当前显示**：
```
电子衣橱 v0.1.0

一款帮助你管理衣物的小程序。

功能：
• 手动录入衣物
• 分类管理
• 衣物展示
```

**期望显示**：
```
电子衣橱 v0.3.0

一款帮助你智能管理衣物的小程序，支持 AI 拍照识别。

功能：
• AI 拍照识别（v0.3.0 新功能）
• 手动录入衣物
• 分类管理
• 衣物展示
• 天气推荐
```

### 根因分析
1. **版本号硬编码**：文案中的版本号 `v0.1.0` 是硬编码的，未跟随实际版本更新
2. **功能列表过时**：v0.2.0 和 v0.3.0 的新功能未同步到文案中
3. **缺少版本同步机制**：没有从 `app.json` 或配置文件读取版本号

### 影响评估
- **用户困惑**：用户看到过时的版本信息，可能认为应用未更新
- **品牌形象受损**：显得产品维护不够专业
- **功能认知缺失**：用户不知道有 AI 识别等新功能

### 修复建议

#### 方案 A：动态读取版本号（推荐）
```javascript
// mine.js
showAbout() {
  const appInfo = require('../../app.json')
  const version = appInfo.version || '0.3.0'  // 从配置读取
  
  wx.showModal({
    title: '关于电子衣橱',
    content: `电子衣橱 v${version}\n\n一款帮助你智能管理衣物的小程序，支持 AI 拍照识别。\n\n功能：\n• AI 拍照识别（v0.3.0 新功能）\n• 手动录入衣物\n• 分类管理\n• 衣物展示\n• 天气推荐`,
    showCancel: false,
    confirmText: '知道了'
  })
}
```

#### 方案 B：创建独立配置文件
```javascript
// config/app-info.js
module.exports = {
  version: '0.3.0',
  name: '电子衣橱',
  description: '一款帮助你智能管理衣物的小程序，支持 AI 拍照识别',
  features: [
    'AI 拍照识别（v0.3.0 新功能）',
    '手动录入衣物',
    '分类管理',
    '衣物展示',
    '天气推荐'
  ]
}
```

#### 方案 C：使用独立"关于我们"页面
创建 `pages/about/about.wxml` 页面，展示更丰富的内容：
- 应用图标和版本
- 功能介绍
- 团队信息
- 联系方式
- 版权声明

### 优先级建议
**P2 - 建议在 v0.3.1 或 v0.4.0 中修复**

---

## 问题 2：清空数据功能存在安全隐患

### 基本信息
| 项目 | 内容 |
|------|------|
| 位置 | 我的 → 清空数据 |
| 文件 | `pages/mine/mine.wxml` 第 32-36 行 + `mine.js` 第 78-91 行 |
| 严重程度 | P2（安全性问题） |
| 影响范围 | 用户数据安全、用户体验 |

### 问题描述
"我的"页面中存在"清空数据"功能，点击后会弹出确认框，确认后删除所有衣物数据。

### 根因分析
1. **PRD 中未定义**：PRD 中没有"清空数据"功能的需求定义
2. **开发过程中添加**：可能是开发阶段为了测试方便添加的临时功能
3. **未在验收阶段移除**：功能残留在正式版本中

### 安全风险

#### 风险 1：误操作无法恢复
```javascript
// 当前实现
clearData() {
  wx.showModal({
    title: '确认清空',
    content: '清空后所有衣物数据将被删除，确定要清空吗？',
    confirmColor: '#ff4d4f',
    success: (res) => {
      if (res.confirm) {
        app.saveClothesData([])  // 直接清空，无备份
        // ...
      }
    }
  })
}
```
- 只有一次确认弹窗
- 没有数据备份
- 删除后无法恢复
- 用户可能误点"确定"

#### 风险 2：位置过于显眼
```xml
<!-- 当前位置 -->
<view class="menu-section">
  <view class="menu-item" bindtap="goToWardrobe">
    <view class="menu-icon">W</view>
    <text class="menu-text">我的衣橱</text>
    <text class="menu-arrow">›</text>
  </view>
  <view class="menu-item" bindtap="clearData">  <!-- 危险操作 -->
    <view class="menu-icon">D</view>
    <text class="menu-text">清空数据</text>
    <text class="menu-arrow">›</text>
  </view>
  <view class="menu-item" bindtap="showAbout">
    <view class="menu-icon">i</view>
    <text class="menu-text">关于我们</text>
    <text class="menu-arrow">›</text>
  </view>
</view>
```
- 危险操作与常规功能并列
- 用户容易误触
- 没有明确的危险标识

#### 风险 3：缺少保护措施
- 没有密码验证
- 没有手势确认
- 没有延时删除（如"30天内可恢复"）
- 没有二次验证（如输入"确认清空"文字）

### 用户体验问题

#### 问题 1：场景不明确
用户什么情况下需要"清空所有数据"？
- 如果是换季整理？→ 应该提供"按季节筛选"
- 如果是重新开始？→ 应该提供"导出数据"选项
- 如果是账户注销？→ 应该在设置中提供"注销账户"功能
- 如果是测试功能？→ 应该在正式版本中移除

#### 问题 2：用户期望不符
- 用户期望的是"管理数据"（导出、备份、恢复）
- 而不是"毁灭性删除"
- 这不符合用户的心理预期

### 产品角度分析

#### 与产品定位冲突
PRD 定义的目标用户是"25-35岁都市白领和学生党"，他们：
- 需要管理大量衣物（单用户最多 500 件）
- 需要数据持久化和安全
- 不应该轻易删除自己的心血

#### 缺少数据管理能力
更合理的数据管理功能应该包括：
- ✅ 导出数据（备份）
- ✅ 导入数据（恢复）
- ✅ 云端同步
- ❌ 清空数据（危险操作）

### 修复建议

#### 方案 A：完全移除（强烈推荐）
```xml
<!-- 移除清空数据菜单项 -->
<view class="menu-section">
  <view class="menu-item" bindtap="goToWardrobe">
    <view class="menu-icon">W</view>
    <text class="menu-text">我的衣橱</text>
    <text class="menu-arrow">›</text>
  </view>
  <!-- 删除 clearData 菜单项 -->
  <view class="menu-item" bindtap="showAbout">
    <view class="menu-icon">i</view>
    <text class="menu-text">关于我们</text>
    <text class="menu-arrow">›</text>
  </view>
</view>
```

#### 方案 B：降级处理（如果确实需要）
如果产品团队认为这个功能必要，建议：
1. **移到二级菜单**：创建"设置"页面，将危险操作隐藏
2. **增加保护措施**：
   ```javascript
   clearData() {
     wx.showModal({
       title: '⚠️ 危险操作',
       content: '此操作将永久删除所有衣物数据，无法恢复！\n\n请输入"确认清空"以继续',
       confirmText: '确认',
       confirmColor: '#ff4d4f',
       editable: true,  // 微信小程序不支持，需要自定义弹窗
       placeholderText: '请输入"确认清空"',
       success: (res) => {
         if (res.confirm && res.content === '确认清空') {
           // 执行清空
         }
       }
     })
   }
   ```
3. **添加危险标识**：
   ```xml
   <view class="menu-item danger" bindtap="clearData">
     <view class="menu-icon" style="color: #ff4d4f;">⚠️</view>
     <text class="menu-text" style="color: #ff4d4f;">清空数据</text>
     <text class="menu-arrow">›</text>
   </view>
   ```

#### 方案 C：替换为数据管理功能
用"数据管理"替代"清空数据"：
```xml
<view class="menu-item" bindtap="showDataManagement">
  <view class="menu-icon">M</view>
  <text class="menu-text">数据管理</text>
  <text class="menu-arrow">›</text>
</view>
```

数据管理页面包括：
- 📤 导出数据（JSON/Excel）
- 📥 导入数据
- ☁️ 云端同步
- 🗑️ 清空数据（在最底部，红色警告）

### 优先级建议
**P1 - 建议立即在 v0.3.1 中修复**

---

## 总结

| 问题 | 严重程度 | 建议版本 | 建议方案 |
|------|----------|----------|----------|
| 关于我们文案过时 | P2 | v0.3.1 | 动态读取版本号 + 更新文案 |
| 清空数据安全隐患 | P1 | v0.3.1 | 完全移除或降级处理 |

### 建议修复顺序
1. **立即修复**：移除/改造"清空数据"功能（安全风险）
2. **尽快修复**：更新"关于我们"文案（用户体验）

### 后续建议
1. **建立版本同步机制**：版本号、功能列表应该从配置文件读取
2. **增加代码审查**：危险操作需要特别审查
3. **完善数据管理**：提供导出、备份、恢复功能，而非"清空"
4. **用户研究**：了解用户真正需要什么功能

---

**报告人**：AI 测试工程师  
**日期**：2026-03-17 18:50