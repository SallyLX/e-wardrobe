// pages/stats/stats.js
const app = getApp()

Page({
  data: {
    // 时间范围选项
    timeRangeOptions: ['本周', '本月', '本季', '全部'],
    currentTimeRange: 0, // 默认显示本周
    
    // 统计数据
    loading: true,
    statsData: null,
    
    // 高频单品 TOP 5
    hotItems: [],
    
    // 冷门单品
    coldItems: [],
    
    // 全部单品列表
    allItems: [],
    
    // 统计概览
    overview: {
      totalOutfits: 0,      // 总搭配次数
      totalItems: 0,        // 总单品数
      avgWearCount: 0,      // 平均穿着次数
      hotItemCount: 0,      // 高频单品数
      coldItemCount: 0      // 冷门单品数
    }
  },

  onLoad() {
    this.loadStats()
  },

  onShow() {
    // 每次显示时刷新
    this.loadStats()
  },

  // 切换时间范围
  onTimeRangeChange(e) {
    const index = e.currentTarget.dataset.index
    if (index === this.data.currentTimeRange) return
    
    this.setData({ 
      currentTimeRange: index,
      loading: true 
    })
    this.loadStats()
  },

  // 加载统计数据
  async loadStats() {
    try {
      // 模拟云函数调用
      const stats = await this.fetchStats()
      
      this.setData({
        ...stats,
        loading: false
      })
    } catch (error) {
      console.error('加载统计失败:', error)
      this.setData({ loading: false })
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    }
  },

  // 模拟获取统计数据
  async fetchStats() {
    const clothes = app.globalData.clothesList || []
    const timeRange = this.data.timeRangeOptions[this.data.currentTimeRange]
    
    // 计算时间范围
    const now = new Date()
    let startDate = new Date()
    
    switch (timeRange) {
      case '本周':
        startDate.setDate(now.getDate() - 7)
        break
      case '本月':
        startDate.setMonth(now.getMonth() - 1)
        break
      case '本季':
        startDate.setMonth(now.getMonth() - 3)
        break
      case '全部':
        startDate = new Date(2020, 0, 1)
        break
    }
    
    // 模拟穿着数据（实际应从云数据库获取）
    const wearStats = this.generateMockWearStats(clothes, startDate, now)
    
    // 计算概览数据
    const totalOutfits = wearStats.reduce((sum, item) => sum + item.wearCount, 0)
    const totalItems = clothes.length
    const avgWearCount = totalItems > 0 ? (totalOutfits / totalItems).toFixed(1) : 0
    const hotItemCount = wearStats.filter(item => item.isHot).length
    const coldItemCount = wearStats.filter(item => item.isCold).length
    
    // 按穿着次数排序
    const sortedItems = [...wearStats].sort((a, b) => b.wearCount - a.wearCount)
    
    // 高频单品 TOP 5
    const hotItems = sortedItems.filter(item => item.isHot).slice(0, 5)
    
    // 冷门单品（未穿或低频）
    const coldItems = sortedItems.filter(item => item.isCold).slice(0, 5)
    
    return {
      hotItems,
      coldItems,
      allItems: sortedItems,
      overview: {
        totalOutfits,
        totalItems,
        avgWearCount,
        hotItemCount,
        coldItemCount
      }
    }
  },

  // 生成模拟穿着数据
  generateMockWearStats(clothes, startDate, endDate) {
    if (!clothes || clothes.length === 0) return []
    
    return clothes.map(item => {
      // 随机生成穿着次数（实际应从数据库查询）
      const wearCount = Math.floor(Math.random() * 20)
      const lastWearDaysAgo = Math.floor(Math.random() * 60)
      const lastWearDate = new Date()
      lastWearDate.setDate(lastWearDate.getDate() - lastWearDaysAgo)
      
      // 判断高频/冷门
      const recentWearCount = Math.floor(Math.random() * 5) // 近7天穿着次数
      const isHot = recentWearCount >= 3
      const isCold = lastWearDaysAgo >= 30
      
      return {
        id: item.id,
        name: item.name,
        category: item.type,
        image: item.image,
        wearCount,
        lastWearDate: this.formatDate(lastWearDate),
        lastWearDaysAgo,
        recentWearCount,
        isHot,
        isCold
      }
    })
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  },

  // 跳转到单品详情
  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    })
  },

  // 查看穿着时间线
  viewTimeline(e) {
    const id = e.currentTarget.dataset.id
    const name = e.currentTarget.dataset.name
    wx.showToast({
      title: `查看${name}的穿着记录`,
      icon: 'none'
    })
    // TODO: 跳转到时间线页面
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadStats().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 分享
  onShareAppMessage() {
    const { overview } = this.data
    return {
      title: `我的衣橱统计：共${overview.totalItems}件单品，平均穿着${overview.avgWearCount}次`,
      path: '/pages/home/home'
    }
  }
})