// pages/home/home.js
const app = getApp()

Page({
  data: {
    userInfo: {},
    totalCount: 0,
    springCount: 0,
    summerCount: 0,
    autumnCount: 0,
    winterCount: 0,
    recentList: []
  },

  onLoad() {
    this.loadUserInfo()
    this.loadStats()
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadStats()
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo') || {}
    this.setData({ userInfo })
  },

  // 加载统计数据
  loadStats() {
    const clothes = app.globalData.clothesList || []
    
    // 统计各季节数量
    const springCount = clothes.filter(item => item.season === '春季').length
    const summerCount = clothes.filter(item => item.season === '夏季').length
    const autumnCount = clothes.filter(item => item.season === '秋季').length
    const winterCount = clothes.filter(item => item.season === '冬季').length

    // 获取最近添加的5件（倒序）
    const recentList = [...clothes].reverse().slice(0, 5)

    this.setData({
      totalCount: clothes.length,
      springCount,
      summerCount,
      autumnCount,
      winterCount,
      recentList
    })
  },

  // 跳转到添加页面
  goToAdd() {
    wx.switchTab({
      url: '/pages/add/add'
    })
  },

  // 跳转到衣橱页面
  goToWardrobe() {
    wx.switchTab({
      url: '/pages/wardrobe/wardrobe'
    })
  },

  // 按季节筛选
  filterBySeason(e) {
    const season = e.currentTarget.dataset.season
    app.filterClothes({ season })
    wx.switchTab({
      url: '/pages/wardrobe/wardrobe'
    })
  },

  // 跳转到详情
  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    })
  }
})