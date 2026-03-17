// app.js
App({
  globalData: {
    userInfo: null,
    clothesList: [],      // 衣物列表
    filteredList: [],     // 筛选后的列表
    
    // v0.2.0 新增
    weatherCache: null,   // 天气缓存
    lastWeatherUpdate: 0, // 天气更新时间戳
    recommendationCache: null, // 推荐缓存
    
    // v0.4.0 新增
    cloudEnvId: null,     // 云开发环境 ID
    cloudReady: false     // 云开发是否就绪
  },

  onLaunch() {
    // 初始化云开发
    if (wx.cloud) {
      this.initCloud()
    } else {
      console.warn('[App] 当前环境不支持云开发，图像识别将使用模拟数据')
    }
    
    // 加载本地存储的衣物数据
    this.loadClothesData()
  },

  /**
   * 初始化云开发环境
   */
  initCloud() {
    // 云开发环境 ID（请在微信公众平台云开发控制台获取）
    // 替换为你的实际环境 ID，例如：cloud1-xxx
    const cloudEnvId = 'your-env-id' // TODO: 替换为真实环境 ID
    
    wx.cloud.init({
      env: cloudEnvId,
      traceUser: true
    })
    
    this.globalData.cloudEnvId = cloudEnvId
    
    // 验证云开发环境是否可用
    this.checkCloudReady()
  },

  /**
   * 检查云开发环境是否就绪
   */
  async checkCloudReady() {
    try {
      // 尝试获取云开发环境信息
      const result = await wx.cloud.callFunction({
        name: 'imageRecognize',
        data: { action: 'ping' }
      }).catch(() => null)
      
      if (result && result.errMsg === 'cloud.callFunction:ok') {
        this.globalData.cloudReady = true
        console.log('[App] 云开发环境就绪')
      } else {
        console.warn('[App] 云函数 imageRecognize 未部署或配置错误')
        console.warn('[App] 请确保：')
        console.warn('  1. 在微信开发者工具中上传并部署云函数')
        console.warn('  2. 在云开发控制台设置环境变量：')
        console.warn('     - BAIDU_API_KEY')
        console.warn('     - BAIDU_SECRET_KEY')
      }
    } catch (error) {
      console.warn('[App] 云开发环境检查失败:', error)
    }
  },

  // 加载衣物数据
  loadClothesData() {
    const clothes = wx.getStorageSync('clothesList') || []
    this.globalData.clothesList = clothes
    this.globalData.filteredList = clothes
  },

  // 保存衣物数据
  saveClothesData(clothes) {
    wx.setStorageSync('clothesList', clothes)
    this.globalData.clothesList = clothes
    this.globalData.filteredList = clothes
    
    // 清除推荐缓存（数据变化后需要重新推荐）
    this.globalData.recommendationCache = null
  },

  // 添加衣物
  addCloth(cloth) {
    const clothes = this.globalData.clothesList
    cloth.id = Date.now().toString()
    cloth.createTime = new Date().toLocaleString('zh-CN')
    clothes.push(cloth)
    this.saveClothesData(clothes)
    return cloth
  },

  // 删除衣物
  deleteCloth(id) {
    let clothes = this.globalData.clothesList
    clothes = clothes.filter(item => item.id !== id)
    this.saveClothesData(clothes)
  },

  // 更新衣物
  updateCloth(cloth) {
    const clothes = this.globalData.clothesList
    const index = clothes.findIndex(item => item.id === cloth.id)
    if (index !== -1) {
      clothes[index] = cloth
      cloth.updateTime = new Date().toLocaleString('zh-CN')
      this.saveClothesData(clothes)
    }
  },

  // 筛选衣物
  filterClothes(filters) {
    let result = this.globalData.clothesList
    
    if (filters.season && filters.season !== 'all') {
      result = result.filter(item => item.season === filters.season)
    }
    
    if (filters.type && filters.type !== 'all') {
      result = result.filter(item => item.type === filters.type)
    }
    
    if (filters.color && filters.color !== 'all') {
      result = result.filter(item => item.color === filters.color)
    }
    
    this.globalData.filteredList = result
    return result
  },

  // 搜索衣物
  searchClothes(keyword) {
    if (!keyword) return this.globalData.clothesList
    
    const lowerKeyword = keyword.toLowerCase()
    return this.globalData.clothesList.filter(item => {
      return (item.name && item.name.toLowerCase().includes(lowerKeyword)) ||
             (item.type && item.type.toLowerCase().includes(lowerKeyword)) ||
             (item.season && item.season.toLowerCase().includes(lowerKeyword)) ||
             (item.color && item.color.toLowerCase().includes(lowerKeyword))
    })
  },

  // 获取衣物详情
  getClothById(id) {
    return this.globalData.clothesList.find(item => item.id === id)
  },

  // 统计数据
  getStatistics() {
    const clothes = this.globalData.clothesList
    
    return {
      total: clothes.length,
      bySeason: {
        spring: clothes.filter(item => item.season === '春季').length,
        summer: clothes.filter(item => item.season === '夏季').length,
        autumn: clothes.filter(item => item.season === '秋季').length,
        winter: clothes.filter(item => item.season === '冬季').length
      },
      byType: this.groupByType(clothes),
      recentAdded: [...clothes].reverse().slice(0, 5)
    }
  },

  // 按类型分组
  groupByType(clothes) {
    const types = ['上衣', '裤子', '裙子', '外套', '鞋子', '配饰']
    const result = {}
    
    types.forEach(type => {
      result[type] = clothes.filter(item => item.type === type).length
    })
    
    return result
  },

  // 清除所有缓存
  clearCache() {
    this.globalData.weatherCache = null
    this.globalData.recommendationCache = null
    this.globalData.lastWeatherUpdate = 0
  }
})