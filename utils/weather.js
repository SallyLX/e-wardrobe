/**
 * 天气工具模块
 * v0.2.0 - 支持天气 API 调用和模拟数据
 */

// 天气类型枚举
const WeatherType = {
  SUNNY: 'sunny',       // 晴天
  CLOUDY: 'cloudy',     // 多云
  RAINY: 'rainy',       // 雨天
  SNOWY: 'snowy',       // 雪天
  WINDY: 'windy',       // 大风
  HOT: 'hot',           // 炎热
  COLD: 'cold'          // 寒冷
}

// 天气图标映射（使用文字替代 emoji）
const WeatherIcons = {
  [WeatherType.SUNNY]: 'Q',
  [WeatherType.CLOUDY]: 'Y',
  [WeatherType.RAINY]: 'Y',
  [WeatherType.SNOWY]: 'X',
  [WeatherType.WINDY]: 'F',
  [WeatherType.HOT]: 'R',
  [WeatherType.COLD]: 'L'
}

// 天气名称映射
const WeatherNames = {
  [WeatherType.SUNNY]: '晴天',
  [WeatherType.CLOUDY]: '多云',
  [WeatherType.RAINY]: '雨天',
  [WeatherType.SNOWY]: '雪天',
  [WeatherType.WINDY]: '大风',
  [WeatherType.HOT]: '炎热',
  [WeatherType.COLD]: '寒冷'
}

// 模拟天气数据（根据季节和随机生成）
const MockWeatherData = {
  spring: [
    { type: WeatherType.SUNNY, temp: [15, 22], humidity: [40, 60] },
    { type: WeatherType.CLOUDY, temp: [12, 20], humidity: [50, 70] },
    { type: WeatherType.RAINY, temp: [10, 18], humidity: [70, 90] }
  ],
  summer: [
    { type: WeatherType.SUNNY, temp: [28, 35], humidity: [50, 70] },
    { type: WeatherType.HOT, temp: [32, 38], humidity: [60, 80] },
    { type: WeatherType.RAINY, temp: [25, 30], humidity: [80, 95] }
  ],
  autumn: [
    { type: WeatherType.SUNNY, temp: [15, 23], humidity: [40, 60] },
    { type: WeatherType.CLOUDY, temp: [10, 18], humidity: [50, 70] },
    { type: WeatherType.WINDY, temp: [8, 16], humidity: [30, 50] }
  ],
  winter: [
    { type: WeatherType.CLOUDY, temp: [-5, 5], humidity: [40, 60] },
    { type: WeatherType.SNOWY, temp: [-10, 0], humidity: [60, 80] },
    { type: WeatherType.COLD, temp: [-15, -5], humidity: [30, 50] }
  ]
}

/**
 * 获取当前季节
 * @returns {string} 季节名称
 */
const getCurrentSeason = () => {
  const month = new Date().getMonth() + 1
  if (month >= 3 && month <= 5) return 'spring'
  if (month >= 6 && month <= 8) return 'summer'
  if (month >= 9 && month <= 11) return 'autumn'
  return 'winter'
}

/**
 * 生成随机数（范围内）
 * @param {number} min 最小值
 * @param {number} max 最大值
 * @returns {number} 随机数
 */
const randomInRange = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * 获取模拟天气数据
 * @returns {Object} 天气数据
 */
const getMockWeather = () => {
  const season = getCurrentSeason()
  const weatherOptions = MockWeatherData[season]
  const randomIndex = Math.floor(Math.random() * weatherOptions.length)
  const weather = weatherOptions[randomIndex]
  
  return {
    type: weather.type,
    icon: WeatherIcons[weather.type],
    name: WeatherNames[weather.type],
    temp: randomInRange(weather.temp[0], weather.temp[1]),
    humidity: randomInRange(weather.humidity[0], weather.humidity[1]),
    wind: randomInRange(1, 5),
    location: '当前位置',
    updateTime: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    isReal: false
  }
}

/**
 * 获取真实天气数据（和风天气 API）
 * @param {string} location 城市名称或坐标
 * @returns {Promise<Object>} 天气数据
 */
const getRealWeather = (location) => {
  return new Promise((resolve, reject) => {
    // TODO: 接入真实天气 API
    // 示例：和风天气 API
    // const API_KEY = 'your-api-key'
    // const url = `https://devapi.qweather.com/v7/weather/now?location=${location}&key=${API_KEY}`
    
    // wx.request({
    //   url,
    //   success: (res) => {
    //     const data = res.data.now
    //     resolve({
    //       type: mapWeatherType(data.text),
    //       icon: WeatherIcons[type],
    //       name: data.text,
    //       temp: parseInt(data.temp),
    //       humidity: parseInt(data.humidity),
    //       wind: parseInt(data.windScale),
    //       location: location,
    //       updateTime: data.obsTime,
    //       isReal: true
    //     })
    //   },
    //   fail: reject
    // })
    
    // 暂时返回模拟数据
    resolve(getMockWeather())
  })
}

/**
 * 根据天气描述映射天气类型
 * @param {string} text 天气描述
 * @returns {string} 天气类型
 */
const mapWeatherType = (text) => {
  const typeMap = {
    '晴': WeatherType.SUNNY,
    '多云': WeatherType.CLOUDY,
    '阴': WeatherType.CLOUDY,
    '雨': WeatherType.RAINY,
    '雪': WeatherType.SNOWY,
    '风': WeatherType.WINDY
  }
  
  for (const [key, value] of Object.entries(typeMap)) {
    if (text.includes(key)) return value
  }
  
  return WeatherType.SUNNY
}

/**
 * 获取天气数据（优先真实 API，失败则使用模拟数据）
 * @param {string} location 位置（可选）
 * @returns {Promise<Object>} 天气数据
 */
const getWeather = (location = 'beijing') => {
  return new Promise((resolve) => {
    // 开发阶段直接使用模拟数据
    // 生产环境可调用 getRealWeather
    resolve(getMockWeather())
  })
}

/**
 * 获取穿衣建议
 * @param {Object} weather 天气数据
 * @returns {string} 穿衣建议
 */
const getClothingAdvice = (weather) => {
  const temp = weather.temp
  const type = weather.type
  
  // 基于温度的建议
  if (temp >= 30) {
    return '天气炎热，建议穿着轻薄透气的夏季服装'
  } else if (temp >= 25) {
    return '天气温暖，适合穿着短袖、薄款上衣'
  } else if (temp >= 20) {
    return '温度适宜，长袖衬衫、薄外套都是好选择'
  } else if (temp >= 15) {
    return '天气微凉，建议搭配外套或薄毛衣'
  } else if (temp >= 10) {
    return '天气偏冷，建议穿着厚外套或毛衣'
  } else if (temp >= 0) {
    return '天气寒冷，注意保暖，穿厚实的冬装'
  } else {
    return '天气严寒，请穿戴羽绒服、保暖内衣'
  }
}

/**
 * 获取天气对应的推荐季节
 * @param {Object} weather 天气数据
 * @returns {string} 推荐季节
 */
const getRecommendedSeason = (weather) => {
  const temp = weather.temp
  
  if (temp >= 25) return '夏季'
  if (temp >= 15) return '春季'
  if (temp >= 10) return '秋季'
  return '冬季'
}

/**
 * 获取天气对应的衣物类型推荐
 * @param {Object} weather 天气数据
 * @returns {Array} 推荐的衣物类型
 */
const getRecommendedTypes = (weather) => {
  const temp = weather.temp
  const type = weather.type
  const types = []
  
  // 基于温度推荐
  if (temp >= 30) {
    types.push('上衣') // 短袖
  } else if (temp >= 20) {
    types.push('上衣', '外套')
  } else if (temp >= 10) {
    types.push('上衣', '外套')
  } else {
    types.push('上衣', '外套') // 厚外套
  }
  
  // 雨天推荐
  if (type === WeatherType.RAINY) {
    types.push('配饰') // 雨具相关
  }
  
  return [...new Set(types)]
}

module.exports = {
  WeatherType,
  WeatherIcons,
  WeatherNames,
  getWeather,
  getMockWeather,
  getRealWeather,
  getClothingAdvice,
  getRecommendedSeason,
  getRecommendedTypes,
  getCurrentSeason
}