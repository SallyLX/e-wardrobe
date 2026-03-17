// pages/outfit-record/outfit-record.js
const app = getApp()
const util = require('../../utils/util')

Page({
  data: {
    date: '',              // 选择的日期 YYYY-MM-DD
    formattedDate: '',     // 格式化后的日期显示
    today: '',             // 今天日期（picker end）
    selectedItems: [],     // 已选单品列表
    selectedIds: [],       // 已选单品ID列表
    note: '',              // 备注
    occasions: [           // 场合选项
      { label: '日常', value: 'daily', selected: false },
      { label: '通勤', value: 'work', selected: false },
      { label: '约会', value: 'date', selected: false },
      { label: '运动', value: 'sport', selected: false },
      { label: '聚会', value: 'party', selected: false },
      { label: '旅行', value: 'travel', selected: false }
    ],
    showPicker: false,     // 显示单品选择器
    canSave: false,        // 是否可保存
    isEdit: false,         // 是否编辑模式
    outfitId: null         // 编辑时的搭配ID
  },

  onLoad(options) {
    // 初始化日期
    this.initDate()
    
    // 处理日期参数（从日历跳转）
    if (options.date) {
      this.setData({
        date: options.date,
        formattedDate: this.formatDateDisplay(options.date)
      })
    }
    
    // 编辑模式
    if (options.id) {
      this.loadOutfit(options.id)
      this.setData({ isEdit: true, outfitId: options.id })
    }
    
    // 复用模式
    if (options.reuse) {
      this.loadOutfit(options.reuse, true)
    }
  },

  // 初始化日期
  initDate() {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const today = `${year}-${month}-${day}`
    
    this.setData({
      date: today,
      today: today,
      formattedDate: this.formatDateDisplay(today)
    })
  },

  // 格式化日期显示
  formatDateDisplay(dateStr) {
    const [year, month, day] = dateStr.split('-')
    const weekDays = ['日', '一', '二', '三', '四', '五', '六']
    const date = new Date(dateStr)
    const weekDay = weekDays[date.getDay()]
    
    // 判断是否今天
    const today = new Date()
    const isToday = date.toDateString() === today.toDateString()
    
    if (isToday) {
      return `${month}月${day}日 今天`
    }
    
    return `${year}年${month}月${day}日 周${weekDay}`
  },

  // 日期变化
  onDateChange(e) {
    const date = e.detail.value
    this.setData({
      date: date,
      formattedDate: this.formatDateDisplay(date)
    })
  },

  // 加载已有搭配（编辑/复用）
  loadOutfit(id, isReuse = false) {
    // 从本地存储加载
    const outfits = wx.getStorageSync('outfits') || []
    const outfit = outfits.find(o => o.id === id)
    
    if (outfit) {
      const selectedItems = outfit.items || []
      const selectedIds = selectedItems.map(item => item.id)
      
      // 设置场合
      const occasions = this.data.occasions.map(o => ({
        ...o,
        selected: o.value === outfit.occasion
      }))
      
      this.setData({
        selectedItems: isReuse ? selectedItems : selectedItems,
        selectedIds: isReuse ? selectedIds : selectedIds,
        note: isReuse ? '' : (outfit.note || ''),
        occasions: occasions,
        date: isReuse ? this.data.date : outfit.date,
        formattedDate: isReuse ? this.data.formattedDate : this.formatDateDisplay(outfit.date)
      })
      
      this.checkCanSave()
    }
  },

  // 显示单品选择器
  showClothesPicker() {
    this.setData({ showPicker: true })
  },

  // 选择器确认
  onPickerConfirm(e) {
    const { selectedIds, selectedItems } = e.detail
    
    this.setData({
      selectedIds: selectedIds,
      selectedItems: selectedItems,
      showPicker: false
    })
    
    this.checkCanSave()
  },

  // 选择器取消
  onPickerCancel() {
    this.setData({ showPicker: false })
  },

  // 移除单品
  removeItem(e) {
    const index = e.currentTarget.dataset.index
    const selectedItems = [...this.data.selectedItems]
    const selectedIds = [...this.data.selectedIds]
    
    selectedItems.splice(index, 1)
    selectedIds.splice(index, 1)
    
    this.setData({
      selectedItems: selectedItems,
      selectedIds: selectedIds
    })
    
    this.checkCanSave()
  },

  // 备注输入
  onNoteInput(e) {
    this.setData({ note: e.detail.value })
  },

  // 切换场合
  toggleOccasion(e) {
    const index = e.currentTarget.dataset.index
    const occasions = this.data.occasions.map((item, i) => ({
      ...item,
      selected: i === index
    }))
    
    this.setData({ occasions })
  },

  // 检查是否可保存
  checkCanSave() {
    const canSave = this.data.selectedItems.length > 0
    this.setData({ canSave })
  },

  // 取消
  onCancel() {
    wx.showModal({
      title: '提示',
      content: '确定要放弃当前编辑吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack()
        }
      }
    })
  },

  // 保存
  onSave() {
    if (!this.data.canSave) {
      util.showToast('请至少选择一件单品')
      return
    }
    
    // 获取选中的场合
    const selectedOccasion = this.data.occasions.find(o => o.selected)
    
    // 构建搭配数据
    const outfit = {
      id: this.data.outfitId || Date.now().toString(),
      date: this.data.date,
      items: this.data.selectedItems,
      note: this.data.note,
      occasion: selectedOccasion ? selectedOccasion.value : '',
      tags: selectedOccasion ? [selectedOccasion.label] : [],
      createdAt: new Date().toLocaleString('zh-CN'),
      updatedAt: new Date().toLocaleString('zh-CN')
    }
    
    // 保存到本地存储
    this.saveOutfit(outfit)
  },

  // 保存搭配
  saveOutfit(outfit) {
    util.showLoading('保存中...')
    
    try {
      let outfits = wx.getStorageSync('outfits') || []
      
      if (this.data.isEdit) {
        // 编辑模式：更新现有记录
        const index = outfits.findIndex(o => o.id === outfit.id)
        if (index !== -1) {
          outfits[index] = outfit
        }
        // 编辑模式下不增加穿着次数
      } else {
        // 新建模式：添加记录
        outfits.push(outfit)
        // 只在新建时更新衣物穿着次数
        this.updateWearCount(outfit.items)
      }
      
      wx.setStorageSync('outfits', outfits)
      
      util.hideLoading()
      util.showToast('保存成功', 'success')
      
      setTimeout(() => {
        wx.navigateBack()
      }, 1000)
      
    } catch (e) {
      util.hideLoading()
      util.showToast('保存失败，请重试')
      console.error('保存搭配失败:', e)
    }
  },

  // 更新穿着次数
  updateWearCount(items) {
    const clothes = app.globalData.clothesList
    
    items.forEach(outfitItem => {
      const cloth = clothes.find(c => c.id === outfitItem.id)
      if (cloth) {
        cloth.wearCount = (cloth.wearCount || 0) + 1
        cloth.lastWearDate = this.data.date
      }
    })
    
    app.saveClothesData(clothes)
  },

  // 分享
  onShareAppMessage() {
    return {
      title: '记录我的今日穿搭',
      path: '/pages/home/home'
    }
  }
})