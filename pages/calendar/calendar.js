// pages/calendar/calendar.js
const app = getApp()
const util = require('../../utils/util')

Page({
  data: {
    currentYear: 0,
    currentMonth: 0,
    currentMonthStr: '',           // 格式化后的月份显示
    weekDays: ['日', '一', '二', '三', '四', '五', '六'],
    calendarDays: [],              // 日历数据
    today: '',                     // 今天日期
    todayStr: '',                  // 今天字符串 YYYY-MM-DD
    outfits: {},                   // 搭配记录 { 'YYYY-MM-DD': outfit }
    loading: false,
    
    // 弹窗相关
    showDetail: false,
    currentOutfit: null,
    currentDate: ''
  },

  onLoad() {
    this.initCalendar()
  },

  onShow() {
    // 每次显示时刷新数据
    this.loadOutfits()
  },

  // 初始化日历
  initCalendar() {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth() + 1
    
    const today = now.getDate()
    const todayStr = this.formatDate(year, month, today)
    
    this.setData({
      currentYear: year,
      currentMonth: month,
      currentMonthStr: `${year}年${month}月`,
      today: today,
      todayStr: todayStr
    })
    
    this.generateCalendarDays()
    this.loadOutfits()
  },

  // 格式化日期
  formatDate(year, month, day) {
    const m = String(month).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    return `${year}-${m}-${d}`
  },

  // 生成日历数据
  generateCalendarDays() {
    const { currentYear, currentMonth, todayStr } = this.data
    const days = []
    
    // 获取当月第一天是周几
    const firstDay = new Date(currentYear, currentMonth - 1, 1).getDay()
    
    // 获取当月天数
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate()
    
    // 获取上个月天数
    const daysInPrevMonth = new Date(currentYear, currentMonth - 1, 0).getDate()
    
    // 填充上个月的日期
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i
      const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1
      const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear
      const dateStr = this.formatDate(prevYear, prevMonth, day)
      
      days.push({
        day: day,
        dateStr: dateStr,
        isCurrentMonth: false,
        isToday: false,
        hasOutfit: false,
        outfit: null
      })
    }
    
    // 填充当月日期
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = this.formatDate(currentYear, currentMonth, day)
      const isToday = dateStr === todayStr
      
      days.push({
        day: day,
        dateStr: dateStr,
        isCurrentMonth: true,
        isToday: isToday,
        hasOutfit: false,
        outfit: null
      })
    }
    
    // 填充下个月的日期（补齐6行）
    const remaining = 42 - days.length
    for (let i = 1; i <= remaining; i++) {
      const nextMonth = currentMonth === 12 ? 1 : currentMonth + 1
      const nextYear = currentMonth === 12 ? currentYear + 1 : currentYear
      const dateStr = this.formatDate(nextYear, nextMonth, i)
      
      days.push({
        day: i,
        dateStr: dateStr,
        isCurrentMonth: false,
        isToday: false,
        hasOutfit: false,
        outfit: null
      })
    }
    
    this.setData({ calendarDays: days })
  },

  // 加载搭配数据
  loadOutfits() {
    const outfits = wx.getStorageSync('outfits') || []
    const outfitsMap = {}
    
    outfits.forEach(outfit => {
      if (outfit.date) {
        outfitsMap[outfit.date] = outfit
      }
    })
    
    this.setData({ outfits: outfitsMap })
    this.updateCalendarOutfits()
  },

  // 更新日历中的搭配数据
  updateCalendarOutfits() {
    const { calendarDays, outfits } = this.data
    
    const updatedDays = calendarDays.map(day => {
      const outfit = outfits[day.dateStr]
      return {
        ...day,
        hasOutfit: !!outfit,
        outfit: outfit || null,
        thumbnail: outfit && outfit.items && outfit.items[0] ? 
          outfit.items[0].image : null
      }
    })
    
    this.setData({ calendarDays: updatedDays })
  },

  // 上个月
  prevMonth() {
    let { currentYear, currentMonth } = this.data
    
    if (currentMonth === 1) {
      currentYear--
      currentMonth = 12
    } else {
      currentMonth--
    }
    
    this.setData({
      currentYear: currentYear,
      currentMonth: currentMonth,
      currentMonthStr: `${currentYear}年${currentMonth}月`
    })
    
    this.generateCalendarDays()
    this.updateCalendarOutfits()
  },

  // 下个月
  nextMonth() {
    let { currentYear, currentMonth } = this.data
    
    if (currentMonth === 12) {
      currentYear++
      currentMonth = 1
    } else {
      currentMonth++
    }
    
    this.setData({
      currentYear: currentYear,
      currentMonth: currentMonth,
      currentMonthStr: `${currentYear}年${currentMonth}月`
    })
    
    this.generateCalendarDays()
    this.updateCalendarOutfits()
  },

  // 点击日期
  onDateTap(e) {
    const { dateStr, hasOutfit, outfit, isCurrentMonth } = e.currentTarget.dataset
    
    if (!isCurrentMonth) return
    
    if (hasOutfit && outfit) {
      // 有搭配记录，显示详情
      this.showOutfitDetail(outfit, dateStr)
    } else {
      // 无搭配记录，跳转创建页面
      this.goToCreateOutfit(dateStr)
    }
  },

  // 长按日期
  onDateLongPress(e) {
    const { dateStr, hasOutfit, outfit, isCurrentMonth } = e.currentTarget.dataset
    
    if (!isCurrentMonth) return
    
    if (hasOutfit && outfit) {
      // 显示操作菜单
      wx.showActionSheet({
        itemList: ['查看详情', '复用此搭配', '编辑', '删除'],
        success: (res) => {
          switch (res.tapIndex) {
            case 0:
              this.showOutfitDetail(outfit, dateStr)
              break
            case 1:
              this.reuseOutfit(outfit)
              break
            case 2:
              this.editOutfit(outfit)
              break
            case 3:
              this.deleteOutfit(outfit)
              break
          }
        }
      })
    }
  },

  // 显示搭配详情
  showOutfitDetail(outfit, dateStr) {
    this.setData({
      showDetail: true,
      currentOutfit: outfit,
      currentDate: dateStr
    })
  },

  // 关闭详情弹窗
  closeDetail() {
    this.setData({
      showDetail: false,
      currentOutfit: null,
      currentDate: ''
    })
  },

  // 跳转创建搭配页面
  goToCreateOutfit(dateStr) {
    wx.navigateTo({
      url: `/pages/outfit-record/outfit-record?date=${dateStr}`
    })
  },

  // 复用搭配
  reuseOutfit(outfit) {
    wx.showModal({
      title: '复用搭配',
      content: '将此搭配应用到今天？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({
            url: `/pages/outfit-record/outfit-record?reuse=${outfit.id}`
          })
        }
      }
    })
  },

  // 编辑搭配
  editOutfit(outfit) {
    wx.navigateTo({
      url: `/pages/outfit-record/outfit-record?id=${outfit.id}`
    })
  },

  // 删除搭配
  deleteOutfit(outfit) {
    wx.showModal({
      title: '删除搭配',
      content: '确定要删除这条搭配记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.doDeleteOutfit(outfit.id)
        }
      }
    })
  },

  // 执行删除
  doDeleteOutfit(outfitId) {
    try {
      let outfits = wx.getStorageSync('outfits') || []
      outfits = outfits.filter(o => o.id !== outfitId)
      wx.setStorageSync('outfits', outfits)
      
      util.showToast('删除成功', 'success')
      this.closeDetail()
      this.loadOutfits()
    } catch (e) {
      util.showToast('删除失败')
      console.error('删除搭配失败:', e)
    }
  },

  // 从详情弹窗复用
  onDetailReuse() {
    if (this.data.currentOutfit) {
      this.reuseOutfit(this.data.currentOutfit)
    }
  },

  // 从详情弹窗编辑
  onDetailEdit() {
    if (this.data.currentOutfit) {
      this.editOutfit(this.data.currentOutfit)
      this.closeDetail()
    }
  },

  // 从详情弹窗删除
  onDetailDelete() {
    if (this.data.currentOutfit) {
      this.deleteOutfit(this.data.currentOutfit)
    }
  },

  // 跳转到记录穿搭页面
  goToRecord() {
    wx.navigateTo({
      url: '/pages/outfit-record/outfit-record'
    })
  },

  // 格式化日期显示
  formatDateDisplay(dateStr) {
    if (!dateStr) return ''
    const [year, month, day] = dateStr.split('-')
    const weekDays = ['日', '一', '二', '三', '四', '五', '六']
    const date = new Date(dateStr)
    const weekDay = weekDays[date.getDay()]
    
    return `${year}年${parseInt(month)}月${parseInt(day)}日 周${weekDay}`
  },

  // 阻止冒泡
  preventBubble() {},

  // 分享
  onShareAppMessage() {
    return {
      title: '我的穿搭日历',
      path: '/pages/calendar/calendar'
    }
  }
})