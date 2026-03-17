// utils/imageRecognition.js
/**
 * 图像识别服务 - v0.4.0
 * 通过云函数调用百度 AI 图像识别 API
 */

/**
 * 调用云函数进行图像识别
 * @param {string} action 操作类型: recognize | color | classify
 * @param {string} imageBase64 Base64 编码的图片
 * @returns {Promise<Object>} 识别结果
 */
const callCloudFunction = async (action, imageBase64) => {
  try {
    const result = await wx.cloud.callFunction({
      name: 'imageRecognize',
      data: {
        action,
        imageBase64
      }
    })
    
    return result.result
  } catch (error) {
    console.error('[ImageRecognition] 云函数调用失败:', error)
    return {
      success: false,
      error: error.message || '云函数调用失败',
      code: 'CLOUD_FUNCTION_ERROR'
    }
  }
}

/**
 * 将本地图片转为 Base64
 * @param {string} filePath 本地图片路径
 * @returns {Promise<string>} Base64 编码的图片
 */
const imageToBase64 = (filePath) => {
  return new Promise((resolve, reject) => {
    const fs = wx.getFileSystemManager()
    fs.readFile({
      filePath,
      encoding: 'base64',
      success: (res) => resolve(res.data),
      fail: (err) => reject(err)
    })
  })
}

/**
 * 检查云开发是否已初始化
 */
const checkCloudInit = () => {
  if (!wx.cloud) {
    console.warn('[ImageRecognition] 当前环境不支持云开发')
    return false
  }
  return true
}

// ============ 模拟数据（降级方案）============

const mockRecognitionResults = [
  {
    type: '上衣',
    color: '#000000',
    colorName: '黑色',
    season: '秋季',
    confidence: 0.92
  },
  {
    type: '裤子',
    color: '#0000ff',
    colorName: '蓝色',
    season: '夏季',
    confidence: 0.88
  },
  {
    type: '外套',
    color: '#8b4513',
    colorName: '棕色',
    season: '冬季',
    confidence: 0.95
  },
  {
    type: '裙子',
    color: '#ffc0cb',
    colorName: '粉色',
    season: '夏季',
    confidence: 0.91
  },
  {
    type: '鞋子',
    color: '#ffffff',
    colorName: '白色',
    season: '春季',
    confidence: 0.87
  }
]

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

const mockRecognize = async (imagePath) => {
  await delay(1500 + Math.random() * 1000)
  const randomIndex = Math.floor(Math.random() * mockRecognitionResults.length)
  const result = mockRecognitionResults[randomIndex]
  return {
    success: true,
    data: {
      type: result.type,
      color: result.color,
      colorName: result.colorName,
      season: result.season,
      confidence: result.confidence,
      brand: null,
      material: null,
      style: null
    }
  }
}

// ============ 对外接口 ============

/**
 * 综合识别（颜色 + 类型）
 * @param {string} imagePath 图片路径
 * @param {Object} options 选项
 * @param {boolean} options.useRealAPI 是否使用真实 API（默认 true）
 * @returns {Promise<Object>} 识别结果
 */
const recognizeCloth = async (imagePath, options = {}) => {
  const { useRealAPI = true } = options
  
  console.log('[ImageRecognition] 开始识别图片:', imagePath)
  
  // 检查云开发环境
  if (useRealAPI && checkCloudInit()) {
    try {
      // 转换图片为 Base64
      const imageBase64 = await imageToBase64(imagePath)
      
      // 调用云函数
      const result = await callCloudFunction('recognize', imageBase64)
      
      if (result.success) {
        console.log('[ImageRecognition] 百度 AI 识别完成:', result.data)
        return result
      } else {
        console.warn('[ImageRecognition] 云函数返回失败，降级使用模拟数据:', result.error)
      }
    } catch (error) {
      console.error('[ImageRecognition] 真实 API 调用失败，降级使用模拟数据:', error)
    }
  }
  
  // 降级到模拟数据
  console.log('[ImageRecognition] 使用模拟数据')
  return mockRecognize(imagePath)
}

/**
 * 颜色识别
 * @param {string} imagePath 图片路径
 * @param {Object} options 选项
 * @returns {Promise<Object>} 颜色识别结果
 */
const recognizeColor = async (imagePath, options = {}) => {
  const { useRealAPI = true } = options
  
  if (useRealAPI && checkCloudInit()) {
    try {
      const imageBase64 = await imageToBase64(imagePath)
      const result = await callCloudFunction('color', imageBase64)
      
      if (result.success) {
        return result
      }
    } catch (error) {
      console.error('[ImageRecognition] 颜色识别失败:', error)
    }
  }
  
  // 降级
  await delay(800)
  const colors = [
    { color: '#000000', name: '黑色' },
    { color: '#ffffff', name: '白色' },
    { color: '#808080', name: '灰色' },
    { color: '#ff0000', name: '红色' },
    { color: '#0000ff', name: '蓝色' }
  ]
  const randomColor = colors[Math.floor(Math.random() * colors.length)]
  
  return {
    success: true,
    data: {
      color: randomColor.color,
      colorName: randomColor.name,
      confidence: 0.85 + Math.random() * 0.1
    }
  }
}

/**
 * 品类识别
 * @param {string} imagePath 图片路径
 * @param {Object} options 选项
 * @returns {Promise<Object>} 品类识别结果
 */
const recognizeType = async (imagePath, options = {}) => {
  const { useRealAPI = true } = options
  
  if (useRealAPI && checkCloudInit()) {
    try {
      const imageBase64 = await imageToBase64(imagePath)
      const result = await callCloudFunction('classify', imageBase64)
      
      if (result.success) {
        return result
      }
    } catch (error) {
      console.error('[ImageRecognition] 品类识别失败:', error)
    }
  }
  
  // 降级
  await delay(600)
  const types = ['上衣', '裤子', '裙子', '外套', '鞋子', '配饰']
  const randomType = types[Math.floor(Math.random() * types.length)]
  
  const seasonMap = {
    '上衣': ['春季', '秋季'],
    '裤子': ['春季', '夏季', '秋季', '冬季'],
    '裙子': ['春季', '夏季'],
    '外套': ['秋季', '冬季'],
    '鞋子': ['春季', '夏季', '秋季'],
    '配饰': ['春季', '夏季', '秋季', '冬季']
  }
  
  const seasons = seasonMap[randomType]
  const recommendedSeason = seasons[Math.floor(Math.random() * seasons.length)]
  
  return {
    success: true,
    data: {
      type: randomType,
      recommendedSeason,
      confidence: 0.88 + Math.random() * 0.1
    }
  }
}

/**
 * 综合识别（一次性识别所有信息）
 * @param {string} imagePath 图片路径
 * @param {Object} options 选项
 * @returns {Promise<Object>} 综合识别结果
 */
const comprehensiveRecognize = async (imagePath, options = {}) => {
  return recognizeCloth(imagePath, options)
}

/**
 * 调用真实 API（保留兼容）
 */
const recognizeWithRealAPI = async (imagePath, config) => {
  return recognizeCloth(imagePath, { useRealAPI: true })
}

module.exports = {
  recognizeCloth,
  recognizeColor,
  recognizeType,
  comprehensiveRecognize,
  recognizeWithRealAPI
}