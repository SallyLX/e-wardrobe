# 电子衣橱 v0.1.0

一款帮助你智能管理衣物的小程序。

## 功能特点

### v0.1.0 功能
- ✅ 手动录入衣物（名称、颜色、季节、类型、图片）
- ✅ 分类管理（按季节/类型筛选）
- ✅ 衣物列表展示
- ✅ 本地数据存储

## 技术栈

- 微信小程序原生开发
- 微信云开发（预留）

## 目录结构

```
e-wardrobe/
├── pages/
│   ├── home/          # 首页
│   │   ├── home.wxml
│   │   ├── home.wxss
│   │   ├── home.js
│   │   └── home.json
│   ├── wardrobe/      # 衣橱页
│   │   ├── wardrobe.wxml
│   │   ├── wardrobe.wxss
│   │   ├── wardrobe.js
│   │   └── wardrobe.json
│   ├── add/           # 录入页
│   │   ├── add.wxml
│   │   ├── add.wxss
│   │   ├── add.js
│   │   └── add.json
│   └── mine/          # 我的页
│       ├── mine.wxml
│       ├── mine.wxss
│       ├── mine.js
│       └── mine.json
├── utils/
│   └── util.js        # 工具函数
├── assets/
│   ├── icons/         # 图标资源
│   └── images/        # 图片资源
├── app.js             # 小程序入口
├── app.json           # 小程序配置
├── app.wxss           # 全局样式
├── sitemap.json       # 站点地图
└── project.config.json # 项目配置
```

## 快速开始

1. 克隆项目到本地
2. 使用微信开发者工具打开项目
3. 在 `project.config.json` 中替换你的 AppID
4. 编译运行

## 后续规划

- [ ] 云开发集成
- [ ] 衣物详情页
- [ ] 穿搭推荐
- [ ] 数据统计
- [ ] 衣物分享

## 版本历史

### v0.1.0 (2026-03-17)
- 初始版本
- 实现基础衣物录入和管理功能
- 支持本地数据存储

---

**注意**: 当前版本使用本地存储模拟数据，暂未连接云开发。后续版本将接入云开发实现数据云端同步。