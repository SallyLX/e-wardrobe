/**
 * 穿搭推荐模块
 * v0.2.0 - 根据天气、场合、颜色搭配推荐穿搭
 */

const { WeatherType, getRecommendedSeason, getRecommendedTypes } = require('./weather')

/**
 * 场合类型
 */
const OccasionType = {
  DAILY: '日常',
  WORK: '工作',
  DATE: '约会',
  SPORT: '运动',
  PARTY: '聚会',
  TRAVEL: '旅行'
}

/**
 * 颜色搭配规则
 * 基于色彩理论：同色系、对比色、相邻色
 */
const ColorMatching = {
  // 基础色系（百搭）
  neutral: ['黑色', '白色', '灰色', '米色', '卡其色'],
  
  // 同色系搭配
  sameFamily: {
    '红色系': ['红色', '粉色', '酒红色', '橘红色'],
    '蓝色系': ['蓝色', '藏蓝色', '天蓝色', '浅蓝色'],
    '绿色系': ['绿色', '墨绿色', '浅绿色', '军绿色'],
    '黄色系': ['黄色', '金色', '姜黄色', '鹅黄色'],
    '紫色系': ['紫色', '淡紫色', '深紫色']
  },
  
  // 对比色搭配（时尚感强）
  contrast: [
    ['黑色', '白色'],
    ['蓝色', '白色'],
    ['红色', '黑色'],
    ['黄色', '黑色'],
    ['绿色', '白色']
  ],
  
  // 相邻色搭配（和谐）
  adjacent: [
    ['蓝色', '绿色'],
    ['红色', '橘色'],
    ['黄色', '绿色'],
    ['紫色', '蓝色']
  ]
}

/**
 * 穿搭规则（基于天气和场合）
 */
const OutfitRules = {
  // 晴天穿搭
  [WeatherType.SUNNY]: {
    layers: 2, // 建议层数
    suggestTypes: ['上衣', '裤子', '裙子', '配饰'],
    avoidTypes: ['外套'], // 温度合适时可省略
    tip: '阳光明媚，适合亮色系穿搭'
  },
  
  // 多云
  [WeatherType.CLOUDY]: {
    layers: 2,
    suggestTypes: ['上衣', '裤子', '外套'],
    avoidTypes: [],
    tip: '云层遮阳，可搭配薄外套'
  },
  
  // 雨天穿搭
  [WeatherType.RAINY]: {
    layers: 2,
    suggestTypes: ['上衣', '外套', '裤子'],
    avoidTypes: ['裙子', '配饰'], // 避免长裙、易湿配饰
    tip: '下雨天建议穿着防水外套'
  },
  
  // 雪天穿搭
  [WeatherType.SNOWY]: {
    layers: 3,
    suggestTypes: ['上衣', '外套', '裤子', '鞋子'],
    avoidTypes: ['裙子'],
    tip: '雪天注意保暖，穿厚实外套'
  },
  
  // 大风穿搭
  [WeatherType.WINDY]: {
    layers: 2,
    suggestTypes: ['上衣', '外套', '裤子'],
    avoidTypes: ['裙子'],
    tip: '风大建议穿长裤，避免穿裙子'
  },
  
  // 炎热穿搭
  [WeatherType.HOT]: {
    layers: 1,
    suggestTypes: ['上衣', '裤子', '裙子'],
    avoidTypes: ['外套'],
    tip: '高温天气，选择透气轻薄的面料'
  },
  
  // 寒冷穿搭
  [WeatherType.COLD]: {
    layers: 3,
    suggestTypes: ['上衣', '外套', '裤子', '配饰'],
    avoidTypes: ['裙子'],
    tip: '寒冷天气，多层次穿搭保暖'
  }
}

/**
 * 从衣物列表中筛选符合条件的衣物
 * @param {Array} clothes 衣物列表
 * @param {Object} filters 筛选条件
 * @returns {Array} 筛选后的列表
 */
const filterClothes = (clothes, filters) => {
  return clothes.filter(item => {
    if (filters.season && item.season !== filters.season) return false
    if (filters.type && item.type !== filters.type) return false
    if (filters.avoidTypes && filters.avoidTypes.includes(item.type)) return false
    return true
  })
}

/**
 * 随机选择一件衣物
 * @param {Array} clothes 衣物列表
 * @param {string} type 衣物类型
 * @returns {Object|null} 选中的衣物
 */
const pickRandom = (clothes, type = null) => {
  let list = clothes
  if (type) {
    list = clothes.filter(item => item.type === type)
  }
  if (list.length === 0) return null
  return list[Math.floor(Math.random() * list.length)]
}

/**
 * 检查颜色搭配是否协调
 * @param {string} color1 颜色1
 * @param {string} color2 颜色2
 * @returns {boolean} 是否协调
 */
const isColorMatched = (color1, color2) => {
  // 基础色百搭
  if (ColorMatching.neutral.includes(color1) || ColorMatching.neutral.includes(color2)) {
    return true
  }
  
  // 检查对比色搭配
  for (const pair of ColorMatching.contrast) {
    if (pair.includes(color1) && pair.includes(color2)) {
      return true
    }
  }
  
  // 检查相邻色搭配
  for (const pair of ColorMatching.adjacent) {
    if (pair.includes(color1) && pair.includes(color2)) {
      return true
    }
  }
  
  // 同色系搭配
  for (const family of Object.values(ColorMatching.sameFamily)) {
    if (family.includes(color1) && family.includes(color2)) {
      return true
    }
  }
  
  return true // 默认允许，让用户自己判断
}

/**
 * 生成今日推荐穿搭
 * @param {Object} weather 天气数据
 * @param {Array} clothes 衣物列表
 * @param {string} occasion 场合（可选）
 * @returns {Object} 推荐穿搭
 */
const generateRecommendation = (weather, clothes, occasion = OccasionType.DAILY) => {
  if (!clothes || clothes.length === 0) {
    return {
      success: false,
      message: '衣橱是空的，快去添加衣物吧~',
      outfit: null,
      weather: null
    }
  }
  
  // 获取天气对应的穿搭规则
  const rule = OutfitRules[weather.type] || OutfitRules[WeatherType.SUNNY]
  
  // 推荐的季节
  const recommendedSeason = getRecommendedSeason(weather)
  
  // 筛选符合条件的衣物
  const seasonClothes = filterClothes(clothes, { season: recommendedSeason })
  const availableClothes = seasonClothes.length > 0 ? seasonClothes : clothes
  
  // 构建穿搭组合
  const outfit = {
    top: null,        // 上衣
    bottom: null,     // 下装（裤子/裙子）
    outerwear: null,  // 外套
    shoes: null,      // 鞋子
    accessory: null   // 配饰
  }
  
  // 选择上衣
  const tops = availableClothes.filter(item => item.type === '上衣')
  if (tops.length > 0) {
    outfit.top = pickRandom(tops)
  }
  
  // 选择下装（裤子或裙子）
  const bottoms = availableClothes.filter(item => 
    item.type === '裤子' || item.type === '裙子'
  )
  
  // 雨天、雪天、大风避免裙子
  let suitableBottoms = bottoms
  if ([WeatherType.RAINY, WeatherType.SNOWY, WeatherType.WINDY].includes(weather.type)) {
    suitableBottoms = bottoms.filter(item => item.type === '裤子')
  }
  
  if (suitableBottoms.length > 0) {
    outfit.bottom = pickRandom(suitableBottoms)
  } else if (bottoms.length > 0) {
    outfit.bottom = pickRandom(bottoms)
  }
  
  // 选择外套（温度较低时）
  if (weather.temp < 25 && !rule.avoidTypes.includes('外套')) {
    const outerwears = availableClothes.filter(item => item.type === '外套')
    if (outerwears.length > 0) {
      outfit.outerwear = pickRandom(outerwears)
    }
  }
  
  // 选择鞋子
  const shoes = availableClothes.filter(item => item.type === '鞋子')
  if (shoes.length > 0) {
    outfit.shoes = pickRandom(shoes)
  }
  
  // 选择配饰
  if (!rule.avoidTypes.includes('配饰')) {
    const accessories = availableClothes.filter(item => item.type === '配饰')
    if (accessories.length > 0) {
      outfit.accessory = pickRandom(accessories)
    }
  }
  
  // 过滤掉 null 值
  const outfitList = Object.values(outfit).filter(item => item !== null)
  
  // 生成推荐说明
  const reasons = []
  reasons.push(`今日${weather.name}，气温${weather.temp}°C`)
  reasons.push(rule.tip)
  
  if (outfit.top) {
    reasons.push(`${outfit.top.name}适合当前天气`)
  }
  
  if (outfit.outerwear) {
    reasons.push(`搭配${outfit.outerwear.name}保暖时尚`)
  }
  
  return {
    success: true,
    message: '已为您生成今日穿搭推荐',
    outfit: outfitList,
    outfitDetail: outfit,
    weather: {
      type: weather.type,
      icon: weather.icon,
      name: weather.name,
      temp: weather.temp,
      advice: rule.tip
    },
    reasons,
    occasion,
    updateTime: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }
}

/**
 * 获取多套推荐方案
 * @param {Object} weather 天气数据
 * @param {Array} clothes 衣物列表
 * @param {number} count 方案数量
 * @returns {Array} 推荐方案列表
 */
const getMultipleRecommendations = (weather, clothes, count = 3) => {
  const recommendations = []
  
  for (let i = 0; i < count; i++) {
    const rec = generateRecommendation(weather, clothes)
    if (rec.success) {
      recommendations.push(rec)
    }
  }
  
  return recommendations
}

/**
 * 智能推荐（根据时间、场合自动判断）
 * @param {Array} clothes 衣物列表
 * @param {Object} weather 天气数据
 * @returns {Object} 推荐结果
 */
const smartRecommend = (clothes, weather) => {
  // 根据时间判断场合
  const hour = new Date().getHours()
  let occasion = OccasionType.DAILY
  
  if (hour >= 9 && hour < 18) {
    occasion = OccasionType.WORK
  } else if (hour >= 18 && hour < 22) {
    occasion = OccasionType.DATE
  }
  
  return generateRecommendation(weather, clothes, occasion)
}

module.exports = {
  OccasionType,
  ColorMatching,
  OutfitRules,
  generateRecommendation,
  getMultipleRecommendations,
  smartRecommend,
  filterClothes,
  pickRandom,
  isColorMatched
}