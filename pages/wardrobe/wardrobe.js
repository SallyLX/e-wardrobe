// pages/wardrobe/wardrobe.js
const app = getApp()

Page({
  data: {
    seasons: ['全部季节', '春季', '夏季', '秋季', '冬季'],
    types: ['全部类型', '上衣', '裤子', '裙子', '外套', '鞋子', '配饰'],
    seasonIndex: 0,
    typeIndex: 0,
    filteredList: [],
    
    // v0.2.0 新增：性能优化相关
    pageSize: 20,        // 每页加载数量
    currentPage: 1,      // 当前页码
    hasMore: true,       // 是否有更多数据
    loading: false,      // 加载中状态
    displayList: [],     // 当前显示的列表（分页）
    viewMode: 'grid',    // 显示模式：grid | list
    sortBy: 'time',      // 排序方式：time | name | type
    scrollTop: 0         // 滚动位置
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
    this.setData({ 
      filteredList: clothes,
      currentPage: 1,
      hasMore: true
    })
    this.loadPageData()
  },

  // 加载分页数据
  loadPageData() {
    const { filteredList, pageSize, currentPage, displayList, loading } = this.data
    
    if (loading) return
    
    const startIndex = 0
    const endIndex = currentPage * pageSize
    const newData = filteredList.slice(startIndex, endIndex)
    
    this.setData({
      displayList: newData,
      hasMore: endIndex < filteredList.length,
      loading: false
    })
  },

  // 加载更多
  loadMore() {
    const { filteredList, pageSize, currentPage, hasMore, loading } = this.data
    
    if (!hasMore || loading) return
    
    this.setData({ loading: true })
    
    const nextPage = currentPage + 1
    const startIndex = currentPage * pageSize
    const endIndex = nextPage * pageSize
    const moreData = filteredList.slice(startIndex, endIndex)
    
    this.setData({
      displayList: [...this.data.displayList, ...moreData],
      currentPage: nextPage,
      hasMore: endIndex < filteredList.length,
      loading: false
    })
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
    const { seasonIndex, typeIndex, seasons, types, sortBy } = this.data
    const filters = {}

    if (seasonIndex > 0) {
      filters.season = seasons[seasonIndex]
    }

    if (typeIndex > 0) {
      filters.type = types[typeIndex]
    }

    let filteredList = app.filterClothes(filters)
    
    // 排序
    filteredList = this.sortList(filteredList, sortBy)

    this.setData({ 
      filteredList,
      currentPage: 1,
      hasMore: true
    })
    this.loadPageData()
  },

  // 排序列表
  sortList(list, sortBy) {
    const sortedList = [...list]
    
    switch (sortBy) {
      case 'time':
        // 按添加时间倒序
        sortedList.sort((a, b) => {
          const timeA = a.createTime ? new Date(a.createTime).getTime() : 0
          const timeB = b.createTime ? new Date(b.createTime).getTime() : 0
          return timeB - timeA
        })
        break
      case 'name':
        // 按名称排序
        sortedList.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
        break
      case 'type':
        // 按类型排序
        sortedList.sort((a, b) => (a.type || '').localeCompare(b.type || ''))
        break
    }
    
    return sortedList
  },

  // 切换显示模式
  toggleViewMode() {
    const newMode = this.data.viewMode === 'grid' ? 'list' : 'grid'
    this.setData({ viewMode: newMode })
  },

  // 切换排序方式
  toggleSort() {
    const sortOptions = ['time', 'name', 'type']
    const currentIndex = sortOptions.indexOf(this.data.sortBy)
    const nextIndex = (currentIndex + 1) % sortOptions.length
    const newSort = sortOptions[nextIndex]
    
    this.setData({ sortBy: newSort })
    this.applyFilters()
  },

  // 图片加载成功
  onImageLoad(e) {
    const { index } = e.currentTarget.dataset
    // 可以用于图片加载统计或优化
  },

  // 图片加载失败
  onImageError(e) {
    const { index } = e.currentTarget.dataset
    // 替换为默认图片
    const displayList = this.data.displayList
    if (displayList[index]) {
      displayList[index].imageError = true
      this.setData({ displayList })
    }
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

  // 滚动到底部
  onScrollToLower() {
    this.loadMore()
  },

  // 滚动事件
  onScroll(e) {
    this.setData({ scrollTop: e.detail.scrollTop })
  },

  // 回到顶部
  scrollToTop() {
    this.setData({ scrollTop: 0 })
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadList()
    wx.stopPullDownRefresh()
  },

  // 分享
  onShareAppMessage() {
    const { seasonIndex, typeIndex, seasons, types, filteredList } = this.data
    
    let title = '我的衣橱'
    if (seasonIndex > 0) {
      title += ` - ${seasons[seasonIndex]}`
    }
    if (typeIndex > 0) {
      title += ` - ${types[typeIndex]}`
    }
    title += ` (${filteredList.length}件)`
    
    return {
      title,
      path: '/pages/wardrobe/wardrobe'
    }
  }
})