// pages/add/add.js
const app = getApp()

Page({
  data: {
    imagePath: '',
    formData: {
      name: '',
      color: '',
      season: '',
      type: '',
      remark: ''
    },
    seasons: ['春季', '夏季', '秋季', '冬季'],
    types: ['上衣', '裤子', '裙子', '外套', '鞋子', '配饰'],
    colorOptions: ['#000000', '#ffffff', '#808080', '#ff0000', '#ff8c00', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#800080', '#ffc0cb', '#8b4513']
  },

  onLoad() {
    // 初始化
  },

  // 选择图片
  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath
        this.setData({ imagePath: tempFilePath })
      }
    })
  },

  // 输入框变化
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`formData.${field}`]: value
    })
  },

  // 选择颜色
  selectColor(e) {
    const color = e.currentTarget.dataset.color
    this.setData({
      'formData.color': color,
      'formData.colorValue': color
    })
  },

  // 选择季节
  selectSeason(e) {
    const season = e.currentTarget.dataset.season
    this.setData({
      'formData.season': season
    })
  },

  // 选择类型
  selectType(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      'formData.type': type
    })
  },

  // 提交表单
  onSubmit() {
    const { formData, imagePath } = this.data

    // 验证必填项
    if (!formData.name.trim()) {
      wx.showToast({ title: '请输入名称', icon: 'none' })
      return
    }
    if (!formData.season) {
      wx.showToast({ title: '请选择季节', icon: 'none' })
      return
    }
    if (!formData.type) {
      wx.showToast({ title: '请选择类型', icon: 'none' })
      return
    }

    // 构建数据
    const clothData = {
      ...formData,
      image: imagePath,
      colorValue: formData.colorValue || formData.color
    }

    // 保存数据
    app.addCloth(clothData)

    wx.showToast({
      title: '添加成功',
      icon: 'success'
    })

    // 重置表单
    this.resetForm()
  },

  // 重置表单
  resetForm() {
    this.setData({
      imagePath: '',
      formData: {
        name: '',
        color: '',
        season: '',
        type: '',
        remark: ''
      }
    })
  }
})