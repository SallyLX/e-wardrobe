// pages/detail/detail.js
const app = getApp()

Page({
  data: {
    cloth: {},
    clothId: ''
  },

  onLoad(options) {
    const { id } = options
    if (id) {
      this.setData({ clothId: id })
      this.loadClothDetail(id)
    }
  },

  // 加载衣物详情
  loadClothDetail(id) {
    const clothes = app.globalData.clothesList || []
    const cloth = clothes.find(item => item.id === id)
    
    if (cloth) {
      this.setData({ cloth })
      wx.setNavigationBarTitle({
        title: cloth.name
      })
    } else {
      wx.showToast({
        title: '衣物不存在',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }
  },

  // 删除衣物
  deleteCloth() {
    wx.showModal({
      title: '确认删除',
      content: `确定要删除"${this.data.cloth.name}"吗？`,
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          app.deleteCloth(this.data.clothId)
          wx.showToast({
            title: '已删除',
            icon: 'success'
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
        }
      }
    })
  },

  // 分享
  onShareAppMessage() {
    return {
      title: `我的衣橱 - ${this.data.cloth.name}`,
      path: `/pages/detail/detail?id=${this.data.clothId}`
    }
  }
})