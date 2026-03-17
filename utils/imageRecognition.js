// utils/imageRecognition.js
/**
 * 图像识别服务 - v0.3.0
 * 模拟 AI 图像识别，实际 API 调用留接口
 */

/**
 * 模拟识别结果
 * 真实场景下应调用图像识别 API（如百度、腾讯云、阿里云等）
 */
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

/**
 * 模拟 API 延迟
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * 模拟图像识别
 * @param {string} imagePath 图片路径
 * @returns {Promise<Object>} 识别结果
 */
const recognizeCloth = async (imagePath) => {
  console.log('[ImageRecognition] 开始识别图片:', imagePath)
  
  // 模拟网络延迟
  await delay(1500 + Math.random() * 1000)
  
  // 随机返回模拟结果
  const randomIndex = Math.floor(Math.random() * mockRecognitionResults.length)
  const result = mockRecognitionResults[randomIndex]
  
  console.log('[ImageRecognition] 识别完成:', result)
  
  return {
    success: true,
    data: {
      type: result.type,
      color: result.color,
      colorName: result.colorName,
      season: result.season,
      confidence: result.confidence,
      // 可扩展：品牌、材质、风格等
      brand: null,
      material: null,
      style: null
    }
  }
}

/**
 * 调用真实图像识别 API（预留接口）
 * @param {string} imagePath 图片路径
 * @param {Object} config API 配置
 * @returns {Promise<Object>} 识别结果
 * 
 * 配置示例:
 * config = {
 *   provider: 'baidu', // baidu | tencent | aliyun
 *   apiKey: 'xxx',
 *   secretKey: 'xxx'
 * }
 */
const recognizeWithRealAPI = async (imagePath, config) => {
  // TODO: 实现真实 API 调用
  // 示例流程：
  // 1. 读取图片文件并转为 base64
  // 2. 调用对应云服务商的图像识别 API
  // 3. 解析返回结果并标准化
  
  console.warn('[ImageRecognition] 真实 API 尚未实现，使用模拟数据')
  return recognizeCloth(imagePath)
}

/**
 * 颜色识别（独立接口）
 * 从图片中提取主要颜色
 * @param {string} imagePath 图片路径
 * @returns {Promise<Object>} 颜色识别结果
 */
const recognizeColor = async (imagePath) => {
  await delay(800)
  
  const colors = [
    { color: '#000000', name: '黑色' },
    { color: '#ffffff', name: '白色' },
    { color: '#808080', name: '灰色' },
    { color: '#ff0000', name: '红色' },
    { color: '#0000ff', name: '蓝色' },
    { color: '#00ff00', name: '绿色' },
    { color: '#ffff00', name: '黄色' },
    { color: '#ffc0cb', name: '粉色' },
    { color: '#8b4513', name: '棕色' },
    { color: '#800080', name: '紫色' }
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
 * 品类识别（独立接口）
 * @param {string} imagePath 图片路径
 * @returns {Promise<Object>} 品类识别结果
 */
const recognizeType = async (imagePath) => {
  await delay(600)
  
  const types = ['上衣', '裤子', '裙子', '外套', '鞋子', '配饰']
  const randomType = types[Math.floor(Math.random() * types.length)]
  
  // 根据类型推断适用季节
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
  const { useRealAPI = false, apiConfig = null } = options
  
  if (useRealAPI && apiConfig) {
    return recognizeWithRealAPI(imagePath, apiConfig)
  }
  
  return recognizeCloth(imagePath)
}

module.exports = {
  recognizeCloth,
  recognizeColor,
  recognizeType,
  comprehensiveRecognize,
  recognizeWithRealAPI
}