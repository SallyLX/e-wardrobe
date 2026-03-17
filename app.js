// app.js
App({
  globalData: {
    userInfo: null,
    clothesList: [], // 衣物列表
    filteredList: [] // 筛选后的列表
  },

  onLaunch() {
    // 初始化云开发
    if (wx.cloud) {
      wx.cloud.init({
        env: 'your-env-id', // 替换为你的云开发环境ID
        traceUser: true
      })
    }
    
    // 加载本地存储的衣物数据
    this.loadClothesData()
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
  },

  // 添加衣物
  addCloth(cloth) {
    const clothes = this.globalData.clothesList
    cloth.id = Date.now().toString()
    cloth.createTime = new Date().toLocaleString()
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
    
    this.globalData.filteredList = result
    return result
  }
})