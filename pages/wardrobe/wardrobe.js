// pages/wardrobe/wardrobe.js
const app = getApp()

Page({
  data: {
    seasons: ['全部季节', '春季', '夏季', '秋季', '冬季'],
    types: ['全部类型', '上衣', '裤子', '裙子', '外套', '鞋子', '配饰'],
    seasonIndex: 0,
    typeIndex: 0,
    filteredList: []
  },

  onLoad() {
    this.loadList()
  },

  onShow() {
    // 每次显示时刷新列表
    this.loadList()
  },

  // 加载列表
  loadList() {
    const clothes = app.globalData.clothesList || []
    this.setData({ filteredList: clothes })
  },

  // 季节筛选
  onSeasonChange(e) {
    const index = e.detail.value
    this.setData({ seasonIndex: index })
    this.applyFilters()
  },

  // 类型筛选
  onTypeChange(e) {
    const index = e.detail.value
    this.setData({ typeIndex: index })
    this.applyFilters()
  },

  // 应用筛选
  applyFilters() {
    const { seasonIndex, typeIndex, seasons, types } = this.data
    const filters = {}

    if (seasonIndex > 0) {
      filters.season = seasons[seasonIndex]
    }

    if (typeIndex > 0) {
      filters.type = types[typeIndex]
    }

    const filteredList = app.filterClothes(filters)
    this.setData({ filteredList })
  },

  // 跳转到详情
  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    })
  },

  // 跳转到添加
  goToAdd() {
    wx.switchTab({
      url: '/pages/add/add'
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadList()
    wx.stopPullDownRefresh()
  }
})