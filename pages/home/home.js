// pages/home/home.js
const app = getApp()
const { getWeather, getClothingAdvice } = require('../../utils/weather')
const { generateRecommendation, smartRecommend } = require('../../utils/recommend')

Page({
  data: {
    userInfo: {},
    totalCount: 0,
    springCount: 0,
    summerCount: 0,
    autumnCount: 0,
    winterCount: 0,
    recentList: [],
    
    // v0.2.0 新增：天气和推荐
    weather: null,
    recommendation: null,
    loading: true,
    clothingAdvice: ''
  },

  onLoad() {
    this.loadUserInfo()
    this.loadStats()
    this.loadWeatherAndRecommendation()
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadStats()
    // 5分钟内不重复请求天气
    const lastUpdate = this.data.weather?.updateTime
    if (!lastUpdate || this.shouldRefreshWeather()) {
      this.loadWeatherAndRecommendation()
    }
  },

  // 判断是否需要刷新天气
  shouldRefreshWeather() {
    const lastUpdate = wx.getStorageSync('lastWeatherUpdate')
    if (!lastUpdate) return true
    
    const now = Date.now()
    const diff = now - lastUpdate
    // 30分钟刷新一次
    return diff > 30 * 60 * 1000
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

  // 加载天气和推荐
  async loadWeatherAndRecommendation() {
    this.setData({ loading: true })
    
    try {
      // 获取天气
      const weather = await getWeather()
      
      // 获取穿衣建议
      const clothingAdvice = getClothingAdvice(weather)
      
      // 生成推荐
      const clothes = app.globalData.clothesList || []
      const recommendation = smartRecommend(clothes, weather)
      
      // 缓存天气更新时间
      wx.setStorageSync('lastWeatherUpdate', Date.now())
      
      this.setData({
        weather,
        clothingAdvice,
        recommendation,
        loading: false
      })
      
    } catch (error) {
      console.error('获取天气失败:', error)
      this.setData({ loading: false })
    }
  },

  // 刷新天气和推荐
  onRefreshWeather() {
    wx.showLoading({ title: '刷新中...' })
    this.loadWeatherAndRecommendation().then(() => {
      wx.hideLoading()
      wx.showToast({ title: '已更新', icon: 'success' })
    })
  },

  // 跳转到添加页面
  goToAdd() {
    wx.switchTab({
      url: '/pages/add/add'
    })
  },

  // 跳转到搭配记录页面
  goToOutfitRecord() {
    wx.navigateTo({
      url: '/pages/outfit-record/outfit-record'
    })
  },

  // 跳转到日历页面
  goToCalendar() {
    wx.navigateTo({
      url: '/pages/calendar/calendar'
    })
  },

  // 跳转到衣橱页面
  goToWardrobe() {
    wx.switchTab({
      url: '/pages/wardrobe/wardrobe'
    })
  },

  // 跳转到统计页面
  goToStats() {
    wx.navigateTo({
      url: '/pages/stats/stats'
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
  },

  // 换一套推荐
  changeRecommendation() {
    if (!this.data.weather) return
    
    const clothes = app.globalData.clothesList || []
    const recommendation = smartRecommend(clothes, this.data.weather)
    
    this.setData({ recommendation })
    
    wx.showToast({
      title: '已换一套',
      icon: 'none'
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    Promise.all([
      this.loadStats(),
      this.loadWeatherAndRecommendation()
    ]).then(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 分享
  onShareAppMessage() {
    const { weather, recommendation } = this.data
    let title = '电子衣橱 - 让穿搭更简单'
    
    if (weather) {
      title = `今天${weather.temp}°C，${recommendation?.message || '看看穿什么'}`
    }
    
    return {
      title,
      path: '/pages/home/home'
    }
  }
})