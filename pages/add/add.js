// pages/add/add.js
const app = getApp()
const imageRecognition = require('../../utils/imageRecognition')
const util = require('../../utils/util')

Page({
  data: {
    imagePath: '',
    formData: {
      name: '',
      color: '',
      colorName: '',
      season: '',
      type: '',
      remark: ''
    },
    seasons: ['春季', '夏季', '秋季', '冬季'],
    types: ['上衣', '裤子', '裙子', '外套', '鞋子', '配饰'],
    colorOptions: ['#000000', '#ffffff', '#808080', '#ff0000', '#ff8c00', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#800080', '#ffc0cb', '#8b4513'],
    
    // AI 识别相关状态
    isRecognizing: false,
    recognizedData: null,
    showRecognizedResult: false
  },

  onLoad() {
    // 初始化
  },

  // ==================== 图片相关 ====================

  /**
   * 选择图片（相册或拍照）
   */
  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath
        this.setData({ 
          imagePath: tempFilePath,
          showRecognizedResult: false
        })
      }
    })
  },

  /**
   * 拍照识别（AI 识别入口）
   */
  captureAndRecognize() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'], // 仅支持拍照
      success: async (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath
        this.setData({ 
          imagePath: tempFilePath,
          showRecognizedResult: false
        })
        
        // 自动触发识别
        await this.recognizeImage()
      }
    })
  },

  /**
   * AI 识别图片
   */
  async recognizeImage() {
    const { imagePath } = this.data
    
    if (!imagePath) {
      util.showToast('请先选择或拍摄图片')
      return
    }
    
    // 显示识别中状态
    this.setData({ isRecognizing: true })
    util.showLoading('AI 识别中...')
    
    try {
      // 调用图像识别服务
      const result = await imageRecognition.comprehensiveRecognize(imagePath)
      
      if (result.success && result.data) {
        const recognized = result.data
        
        // 保存识别结果
        this.setData({
          recognizedData: recognized,
          showRecognizedResult: true
        })
        
        // 显示识别结果弹窗
        this.showRecognizedModal(recognized)
        
        console.log('[AI识别结果]', recognized)
      } else {
        util.showToast('识别失败，请重试')
      }
    } catch (error) {
      console.error('[AI识别错误]', error)
      util.showToast('识别出错，请重试')
    } finally {
      this.setData({ isRecognizing: false })
      util.hideLoading()
    }
  },

  /**
   * 显示识别结果弹窗
   */
  showRecognizedModal(recognized) {
    const colorName = recognized.colorName || this.getColorName(recognized.color)
    const confidence = Math.round(recognized.confidence * 100)
    
    wx.showModal({
      title: '🤖 AI 识别结果',
      content: `品类：${recognized.type}\n颜色：${colorName}\n推荐季节：${recognized.season}\n\n置信度：${confidence}%\n\n是否应用识别结果？`,
      confirmText: '应用',
      cancelText: '手动填写',
      success: (res) => {
        if (res.confirm) {
          this.applyRecognizedData(recognized)
        }
      }
    })
  },

  /**
   * 应用识别结果到表单
   */
  applyRecognizedData(recognized) {
    const updates = {
      'formData.type': recognized.type,
      'formData.color': recognized.color,
      'formData.colorName': recognized.colorName || this.getColorName(recognized.color),
      'formData.season': recognized.season
    }
    
    this.setData(updates)
    
    util.showToast('已应用识别结果', 'success')
    
    // 滚动到表单区域
    wx.pageScrollTo({
      selector: '.form-section',
      duration: 300
    })
  },

  /**
   * 根据颜色值获取颜色名称
   */
  getColorName(colorValue) {
    const colorMap = {
      '#000000': '黑色',
      '#ffffff': '白色',
      '#808080': '灰色',
      '#ff0000': '红色',
      '#ff8c00': '橙色',
      '#ffff00': '黄色',
      '#00ff00': '绿色',
      '#00ffff': '青色',
      '#0000ff': '蓝色',
      '#800080': '紫色',
      '#ffc0cb': '粉色',
      '#8b4513': '棕色'
    }
    return colorMap[colorValue] || '未知颜色'
  },

  // ==================== 表单操作 ====================

  /**
   * 输入框变化
   */
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`formData.${field}`]: value
    })
  },

  /**
   * 选择颜色
   */
  selectColor(e) {
    const color = e.currentTarget.dataset.color
    const colorName = this.getColorName(color)
    this.setData({
      'formData.color': color,
      'formData.colorName': colorName
    })
  },

  /**
   * 选择季节
   */
  selectSeason(e) {
    const season = e.currentTarget.dataset.season
    this.setData({
      'formData.season': season
    })
  },

  /**
   * 选择类型
   */
  selectType(e) {
    const type = e.currentTarget.dataset.type
    this.setData({
      'formData.type': type
    })
  },

  // ==================== 提交相关 ====================

  /**
   * 提交表单
   */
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
      colorValue: formData.color,
      colorName: formData.colorName || this.getColorName(formData.color)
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

  /**
   * 重置表单
   */
  resetForm() {
    this.setData({
      imagePath: '',
      formData: {
        name: '',
        color: '',
        colorName: '',
        season: '',
        type: '',
        remark: ''
      },
      recognizedData: null,
      showRecognizedResult: false
    })
  }
})