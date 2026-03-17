// components/clothes-picker/clothes-picker.js
const app = getApp()

Component({
  properties: {
    // 已选中的单品ID列表
    selectedIds: {
      type: Array,
      value: []
    },
    // 最大可选数量
    maxSelect: {
      type: Number,
      value: 10
    }
  },

  data: {
    clothesList: [],      // 全部衣物
    displayList: [],      // 展示的衣物（筛选后）
    selectedItems: [],    // 已选单品详情
    selectedIdsSet: {},   // 已选ID集合（用于快速查找）
    types: ['上衣', '裤子', '裙子', '外套', '鞋子', '配饰'],
    currentType: '',      // 当前筛选类型
    keyword: '',          // 搜索关键词
    loading: false
  },

  lifetimes: {
    attached() {
      this.loadClothes()
      // 初始化已选单品
      this.initSelectedItems()
    }
  },

  observers: {
    'selectedIds': function(ids) {
      if (ids && ids.length > 0) {
        this.initSelectedItems()
      }
    }
  },

  methods: {
    // 加载衣物数据
    loadClothes() {
      this.setData({ loading: true })
      
      const clothes = app.globalData.clothesList || []
      
      this.setData({
        clothesList: clothes,
        displayList: clothes,
        loading: false
      })
    },

    // 初始化已选单品
    initSelectedItems() {
      const clothes = app.globalData.clothesList || []
      const selectedIdsSet = {}
      this.properties.selectedIds.forEach(id => {
        selectedIdsSet[id] = true
      })
      
      const selectedItems = this.properties.selectedIds
        .map(id => clothes.find(c => c.id === id))
        .filter(Boolean)
      
      // 更新 displayList 的选中状态
      const displayList = this.data.displayList.map(item => ({
        ...item,
        _selected: selectedIdsSet[item.id] || false
      }))
      
      this.setData({ selectedItems, selectedIdsSet, displayList })
    },

    // 切换单品选择
    toggleItem(e) {
      const item = e.currentTarget.dataset.item
      const selectedItems = [...this.data.selectedItems]
      const selectedIdsSet = { ...this.data.selectedIdsSet }
      const index = selectedItems.findIndex(i => i.id === item.id)
      
      if (index > -1) {
        // 取消选择
        selectedItems.splice(index, 1)
        delete selectedIdsSet[item.id]
      } else {
        // 检查是否超过最大数量
        if (selectedItems.length >= this.properties.maxSelect) {
          wx.showToast({
            title: `最多选择${this.properties.maxSelect}件`,
            icon: 'none'
          })
          return
        }
        // 添加选择
        selectedItems.push(item)
        selectedIdsSet[item.id] = true
      }
      
      // 更新 displayList 的选中状态
      const displayList = this.data.displayList.map(i => ({
        ...i,
        _selected: selectedIdsSet[i.id] || false
      }))
      
      this.setData({ selectedItems, selectedIdsSet, displayList })
    },

    // 移除已选单品
    removeItem(e) {
      const id = e.currentTarget.dataset.id
      const selectedItems = this.data.selectedItems.filter(i => i.id !== id)
      const selectedIdsSet = { ...this.data.selectedIdsSet }
      delete selectedIdsSet[id]
      
      // 更新 displayList 的选中状态
      const displayList = this.data.displayList.map(i => ({
        ...i,
        _selected: selectedIdsSet[i.id] || false
      }))
      
      this.setData({ selectedItems, selectedIdsSet, displayList })
    },

    // 搜索
    onSearch(e) {
      const keyword = e.detail.value.toLowerCase()
      this.setData({ keyword })
      this.applyFilters()
    },

    // 类型筛选
    onTypeChange(e) {
      const type = e.currentTarget.dataset.type
      this.setData({ currentType: type })
      this.applyFilters()
    },

    // 应用筛选
    applyFilters() {
      const { clothesList, currentType, keyword, selectedIdsSet } = this.data
      
      let result = clothesList
      
      // 类型筛选
      if (currentType) {
        result = result.filter(item => item.type === currentType)
      }
      
      // 关键词搜索
      if (keyword) {
        result = result.filter(item => {
          return (item.name && item.name.toLowerCase().includes(keyword)) ||
                 (item.type && item.type.toLowerCase().includes(keyword)) ||
                 (item.color && item.color.toLowerCase().includes(keyword))
        })
      }
      
      // 添加选中状态
      result = result.map(item => ({
        ...item,
        _selected: selectedIdsSet[item.id] || false
      }))
      
      this.setData({ displayList: result })
    },

    // 确认选择
    onConfirm() {
      const selectedIds = this.data.selectedItems.map(item => item.id)
      this.triggerEvent('confirm', {
        selectedIds: selectedIds,
        selectedItems: this.data.selectedItems
      })
    },

    // 取消
    onCancel() {
      this.triggerEvent('cancel')
    },

    // 去添加单品
    goToAdd() {
      wx.navigateTo({
        url: '/pages/add/add'
      })
    },

    // 阻止冒泡
    preventBubble() {},

    // 阻止滚动穿透
    preventTouchMove() {}
  }
})