// pages/mine/mine.js
const app = getApp()

Page({
  data: {
    userInfo: {},
    isLoggedIn: false,
    totalCount: 0,
    typeCount: 0,
    recentCount: 0
  },

  onLoad() {
    this.checkLogin()
    this.loadStats()
  },

  onShow() {
    this.loadStats()
  },

  // 检查登录状态
  checkLogin() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({
        userInfo,
        isLoggedIn: true
      })
    }
  },

  // 获取用户信息
  onGetUserInfo(e) {
    if (e.detail.userInfo) {
      const userInfo = e.detail.userInfo
      wx.setStorageSync('userInfo', userInfo)
      this.setData({
        userInfo,
        isLoggedIn: true
      })
      wx.showToast({ title: '登录成功', icon: 'success' })
    }
  },

  // 加载统计数据
  loadStats() {
    const clothes = app.globalData.clothesList || []
    
    // 统计分类数
    const typeSet = new Set(clothes.map(item => item.type))
    
    // 统计本月新增
    const now = new Date()
    const thisMonth = now.getMonth()
    const thisYear = now.getFullYear()
    const recentCount = clothes.filter(item => {
      const createTime = new Date(item.createTime)
      return createTime.getMonth() === thisMonth && createTime.getFullYear() === thisYear
    }).length

    this.setData({
      totalCount: clothes.length,
      typeCount: typeSet.size,
      recentCount
    })
  },

  // 跳转到衣橱
  goToWardrobe() {
    wx.switchTab({
      url: '/pages/wardrobe/wardrobe'
    })
  },

  // 清空数据
  clearData() {
    wx.showModal({
      title: '确认清空',
      content: '清空后所有衣物数据将被删除，确定要清空吗？',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          app.saveClothesData([])
          this.loadStats()
          wx.showToast({
            title: '已清空',
            icon: 'success'
          })
        }
      }
    })
  },

  // 关于我们
  showAbout() {
    wx.showModal({
      title: '关于电子衣橱',
      content: '电子衣橱 v0.1.0\n\n一款帮助你管理衣物的小程序。\n\n功能：\n• 手动录入衣物\n• 分类管理\n• 衣物展示',
      showCancel: false,
      confirmText: '知道了'
    })
  }
})