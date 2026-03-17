// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

/**
 * 获取百度 AI Access Token
 * @param {string} apiKey 百度 API Key
 * @param {string} secretKey 百度 Secret Key
 * @returns {Promise<string>} access_token
 */
async function getBaiduAccessToken(apiKey, secretKey) {
  const url = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${apiKey}&client_secret=${secretKey}`
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    }
  })
  
  const data = await response.json()
  
  if (data.error) {
    throw new Error(`获取 access_token 失败: ${data.error_description}`)
  }
  
  return data.access_token
}

/**
 * 调用百度图像主体检测 API
 * @param {string} accessToken 百度 access_token
 * @param {string} imageBase64 Base64 编码的图片
 * @returns {Promise<Object>} 识别结果
 */
async function detectClothing(accessToken, imageBase64) {
  const url = `https://aip.baidubce.com/rest/2.0/image-classify/v1/object_detect?access_token=${accessToken}`
  
  const params = new URLSearchParams()
  params.append('image', imageBase64)
  params.append('with_face', '0') // 不检测人脸
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  })
  
  return await response.json()
}

/**
 * 调用百度图像分类 API（备用方案）
 * 使用通用物体识别
 * @param {string} accessToken 百度 access_token
 * @param {string} imageBase64 Base64 编码的图片
 * @returns {Promise<Object>} 识别结果
 */
async function classifyImage(accessToken, imageBase64) {
  const url = `https://aip.baidubce.com/rest/2.0/image-classify/v2/advanced_general?access_token=${accessToken}`
  
  const params = new URLSearchParams()
  params.append('image', imageBase64)
  params.append('baike_num', '0')
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  })
  
  return await response.json()
}

/**
 * 调用百度颜色识别 API
 * @param {string} accessToken 百度 access_token
 * @param {string} imageBase64 Base64 编码的图片
 * @returns {Promise<Object>} 颜色识别结果
 */
async function recognizeColor(accessToken, imageBase64) {
  const url = `https://aip.baidubce.com/rest/2.0/image-classify/v1/color?access_token=${accessToken}`
  
  const params = new URLSearchParams()
  params.append('image', imageBase64)
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  })
  
  return await response.json()
}

/**
 * 映射服装类型
 * 百度识别结果 -> 应用内服装类型
 */
const clothingTypeMap = {
  '上衣': '上衣',
  '衬衫': '上衣',
  'T恤': '上衣',
  '毛衣': '上衣',
  '卫衣': '上衣',
  '外套': '外套',
  '夹克': '外套',
  '大衣': '外套',
  '羽绒服': '外套',
  '西装': '外套',
  '裤子': '裤子',
  '牛仔裤': '裤子',
  '休闲裤': '裤子',
  '短裤': '裤子',
  '裙子': '裙子',
  '连衣裙': '裙子',
  '短裙': '裙子',
  '鞋': '鞋子',
  '运动鞋': '鞋子',
  '皮鞋': '鞋子',
  '靴子': '鞋子',
  '高跟鞋': '鞋子',
  '包': '配饰',
  '帽子': '配饰',
  '围巾': '配饰',
  '手套': '配饰'
}

/**
 * 根据关键词匹配服装类型
 * @param {string} keyword 识别关键词
 * @returns {string} 服装类型
 */
function matchClothingType(keyword) {
  if (!keyword) return '上衣'
  
  const lowerKeyword = keyword.toLowerCase()
  
  for (const [key, value] of Object.entries(clothingTypeMap)) {
    if (lowerKeyword.includes(key) || key.includes(lowerKeyword)) {
      return value
    }
  }
  
  return '上衣' // 默认类型
}

/**
 * 根据服装类型推断适用季节
 */
const seasonByType = {
  '上衣': '秋季',
  '外套': '冬季',
  '裤子': '秋季',
  '裙子': '夏季',
  '鞋子': '春季',
  '配饰': '春季'
}

/**
 * 颜色名称映射
 */
const colorNameMap = {
  '黑色': '黑色',
  '白色': '白色',
  '灰色': '灰色',
  '红色': '红色',
  '蓝色': '蓝色',
  '绿色': '绿色',
  '黄色': '黄色',
  '粉色': '粉色',
  '棕色': '棕色',
  '紫色': '紫色',
  '橙色': '橙色',
  '米色': '米色',
  '卡其色': '卡其色'
}

/**
 * 从十六进制颜色推断颜色名称
 */
function getColorName(hexColor) {
  if (!hexColor) return '未知'
  
  // 简化的颜色判断逻辑
  const color = hexColor.replace('#', '').toLowerCase()
  const r = parseInt(color.substr(0, 2), 16)
  const g = parseInt(color.substr(2, 2), 16)
  const b = parseInt(color.substr(4, 2), 16)
  
  // 黑色
  if (r < 50 && g < 50 && b < 50) return '黑色'
  // 白色
  if (r > 200 && g > 200 && b > 200) return '白色'
  // 灰色
  if (Math.abs(r - g) < 30 && Math.abs(g - b) < 30 && Math.abs(r - b) < 30) return '灰色'
  // 红色
  if (r > g + 50 && r > b + 50) return '红色'
  // 绿色
  if (g > r + 30 && g > b + 30) return '绿色'
  // 蓝色
  if (b > r + 30 && b > g + 30) return '蓝色'
  // 黄色
  if (r > 200 && g > 200 && b < 100) return '黄色'
  // 粉色
  if (r > 200 && g > 100 && g < 200 && b > 150) return '粉色'
  // 棕色
  if (r > 100 && r < 200 && g > 50 && g < 150 && b < 100) return '棕色'
  // 紫色
  if (r > 100 && b > r && b > g) return '紫色'
  // 橙色
  if (r > 200 && g > 100 && g < 200 && b < 100) return '橙色'
  
  return '未知'
}

// 云函数入口函数
exports.main = async (event, context) => {
  const { action, imageBase64 } = event
  
  // 从云环境变量获取 API 凭证
  const apiKey = process.env.BAIDU_API_KEY
  const secretKey = process.env.BAIDU_SECRET_KEY
  
  if (!apiKey || !secretKey) {
    return {
      success: false,
      error: 'BAIDU_API_KEY 或 BAIDU_SECRET_KEY 未配置',
      code: 'MISSING_CREDENTIALS'
    }
  }
  
  if (!imageBase64) {
    return {
      success: false,
      error: '缺少图片数据',
      code: 'MISSING_IMAGE'
    }
  }
  
  try {
    // 获取 access_token
    const accessToken = await getBaiduAccessToken(apiKey, secretKey)
    
    // 根据不同 action 执行不同操作
    switch (action) {
      case 'color':
        // 仅识别颜色
        const colorResult = await recognizeColor(accessToken, imageBase64)
        
        if (colorResult.error_code) {
          throw new Error(colorResult.error_msg)
        }
        
        const mainColor = colorResult.result?.[0]?.color || '#000000'
        return {
          success: true,
          data: {
            color: mainColor,
            colorName: getColorName(mainColor),
            colors: colorResult.result?.slice(0, 3)?.map(c => ({
              color: c.color,
              name: getColorName(c.color),
              ratio: c.ratio
            })) || []
          }
        }
      
      case 'classify':
        // 仅识别类型
        const classifyResult = await classifyImage(accessToken, imageBase64)
        
        if (classifyResult.error_code) {
          throw new Error(classifyResult.error_msg)
        }
        
        const topResult = classifyResult.result?.[0]
        const clothingType = matchClothingType(topResult?.keyword)
        
        return {
          success: true,
          data: {
            type: clothingType,
            keyword: topResult?.keyword,
            confidence: topResult?.score || 0,
            season: seasonByType[clothingType] || '春季'
          }
        }
      
      case 'recognize':
      default:
        // 综合识别（颜色 + 类型）
        const [colorData, classifyData] = await Promise.all([
          recognizeColor(accessToken, imageBase64),
          classifyImage(accessToken, imageBase64)
        ])
        
        // 处理颜色结果
        let color = '#000000'
        let colorName = '黑色'
        
        if (!colorData.error_code && colorData.result?.length > 0) {
          color = colorData.result[0].color
          colorName = getColorName(color)
        }
        
        // 处理分类结果
        let clothingTypeResult = '上衣'
        let keyword = ''
        let confidence = 0
        let season = '秋季'
        
        if (!classifyData.error_code && classifyData.result?.length > 0) {
          const top = classifyData.result[0]
          keyword = top.keyword
          confidence = top.score
          clothingTypeResult = matchClothingType(keyword)
          season = seasonByType[clothingTypeResult] || '秋季'
        }
        
        return {
          success: true,
          data: {
            type: clothingTypeResult,
            color,
            colorName,
            season,
            confidence,
            keyword,
            brand: null,
            material: null,
            style: null
          }
        }
    }
    
  } catch (error) {
    console.error('图像识别失败:', error)
    return {
      success: false,
      error: error.message || '图像识别失败',
      code: 'RECOGNITION_FAILED'
    }
  }
}