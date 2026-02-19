/**
 * 智能推荐服务
 * 实现基于内容的推荐算法 (Content-Based Filtering)
 * 考虑因素：
 * 1. 商品类别相似度
 * 2. 价格区间相似度
 * 3. 用户浏览历史
 * 4. 用户购买历史
 * 5. 商品评分
 */

/**
 * 计算两个商品之间的相似度
 * @param {Object} product1 - 商品1
 * @param {Object} product2 - 商品2
 * @returns {number} - 相似度得分 (0-1)
 */
const calculateSimilarity = (product1, product2) => {
  let score = 0
  let weightSum = 0

  // 1. 类别相似度 (权重: 40%) - 同类别商品得分高
  const categoryWeight = 0.4
  const categoryScore = product1.category === product2.category ? 1 : 0
  score += categoryScore * categoryWeight
  weightSum += categoryWeight

  // 2. 价格相似度 (权重: 25%) - 价格差异越小得分越高
  const priceWeight = 0.25
  const priceDiff = Math.abs(product1.price - product2.price)
  const maxPrice = Math.max(product1.price, product2.price)
  const priceSimilarity = maxPrice > 0 ? 1 - (priceDiff / maxPrice) : 1
  score += priceSimilarity * priceWeight
  weightSum += priceWeight

  // 3. 评分相似度 (权重: 20%) - 评分越接近得分越高
  const ratingWeight = 0.2
  const ratingDiff = Math.abs(product1.rating - product2.rating)
  const ratingSimilarity = 1 - (ratingDiff / 5) // 最大评分差为5
  score += ratingSimilarity * ratingWeight
  weightSum += ratingWeight

  // 4. 库存状态 (权重: 15%) - 有库存商品优先
  const stockWeight = 0.15
  const stockScore = (product2.stock > 0 ? 1 : 0)
  score += stockScore * stockWeight
  weightSum += stockWeight

  // 归一化得分
  return weightSum > 0 ? score / weightSum : 0
}

/**
 * 根据用户浏览历史推荐商品
 * @param {Array} viewedProducts - 用户浏览过的商品列表
 * @param {Array} allProducts - 所有商品列表
 * @param {number} limit - 推荐数量限制
 * @returns {Array} - 推荐商品列表
 */
const recommendByViewHistory = (viewedProducts, allProducts, limit = 10) => {
  if (!viewedProducts || viewedProducts.length === 0) {
    // 如果没有浏览历史，返回热门商品（评分高的）
    return allProducts
      .filter(p => p.stock > 0)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit)
  }

  // 获取最近浏览的商品（最近浏览的权重更高）
  const recentProducts = viewedProducts.slice(-5)

  // 计算每个未浏览商品的推荐得分
  const viewedIds = new Set(viewedProducts.map(p => p.id))
  const recommendations = allProducts
    .filter(p => !viewedIds.has(p.id) && p.stock > 0)
    .map(product => {
      // 计算与所有浏览商品的平均相似度
      const similarityScores = recentProducts.map(viewedProduct =>
        calculateSimilarity(viewedProduct, product)
      )

      // 最近浏览的商品权重更高
      const weights = similarityScores.map((_, index) => (index + 1) / similarityScores.length)
      const weightedSum = similarityScores.reduce((sum, score, index) =>
        sum + score * weights[index], 0)
      const avgSimilarity = weightedSum / weights.length

      return {
        ...product,
        recommendationScore: avgSimilarity,
        recommendationReason: '基于您的浏览历史推荐'
      }
    })

  // 按推荐得分排序并返回前N个
  return recommendations
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, limit)
}

/**
 * 根据当前商品推荐相似商品
 * @param {Object} currentProduct - 当前浏览的商品
 * @param {Array} allProducts - 所有商品列表
 * @param {number} limit - 推荐数量限制
 * @returns {Array} - 推荐商品列表
 */
const recommendByProduct = (currentProduct, allProducts, limit = 8) => {
  if (!currentProduct) {
    return []
  }

  const recommendations = allProducts
    .filter(p => p.id !== currentProduct.id && p.stock > 0)
    .map(product => ({
      ...product,
      recommendationScore: calculateSimilarity(currentProduct, product),
      recommendationReason: `与"${currentProduct.name}"相似`
    }))

  return recommendations
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, limit)
}

/**
 * 根据用户购买历史推荐商品
 * @param {Array} purchasedProducts - 用户购买过的商品列表
 * @param {Array} allProducts - 所有商品列表
 * @param {number} limit - 推荐数量限制
 * @returns {Array} - 推荐商品列表
 */
const recommendByPurchaseHistory = (purchasedProducts, allProducts, limit = 10) => {
  if (!purchasedProducts || purchasedProducts.length === 0) {
    return []
  }

  // 购买过的类别（用户偏好分析）
  const categoryCount = {}
  purchasedProducts.forEach(product => {
    categoryCount[product.category] = (categoryCount[product.category] || 0) + 1
  })

  // 找出用户最喜欢的类别
  const favoriteCategories = Object.entries(categoryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0])

  // 购买过的商品ID
  const purchasedIds = new Set(purchasedProducts.map(p => p.id))

  // 推荐用户喜欢的类别中的高评分商品
  const recommendations = allProducts
    .filter(p => !purchasedIds.has(p.id) && p.stock > 0)
    .map(product => {
      let score = 0

      // 如果是用户喜欢的类别，加分
      if (favoriteCategories.includes(product.category)) {
        const categoryIndex = favoriteCategories.indexOf(product.category)
        score += (3 - categoryIndex) * 0.4 // 类别排名权重
      }

      // 评分权重
      score += (product.rating / 5) * 0.3

      // 价格适中（避免只推荐贵的或便宜的）
      const avgPurchasePrice = purchasedProducts.reduce((sum, p) => sum + p.price, 0) / purchasedProducts.length
      const priceDiff = Math.abs(product.price - avgPurchasePrice)
      const priceScore = Math.max(0, 1 - priceDiff / avgPurchasePrice)
      score += priceScore * 0.3

      return {
        ...product,
        recommendationScore: score,
        recommendationReason: favoriteCategories.includes(product.category)
          ? `基于您购买的${product.category}类商品推荐`
          : '为您精选推荐'
      }
    })

  return recommendations
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, limit)
}

/**
 * 综合推荐（结合多种推荐策略）
 * @param {Object} userBehavior - 用户行为数据
 * @param {Array} allProducts - 所有商品列表
 * @param {number} limit - 推荐数量限制
 * @returns {Array} - 推荐商品列表
 */
const getComprehensiveRecommendations = (userBehavior, allProducts, limit = 10) => {
  const { viewedProducts = [], purchasedProducts = [] } = userBehavior

  // 获取各种推荐
  const viewRecs = recommendByViewHistory(viewedProducts, allProducts, limit)
  const purchaseRecs = recommendByPurchaseHistory(purchasedProducts, allProducts, limit)

  // 合并推荐并去重
  const recMap = new Map()

  // 添加基于浏览的推荐（权重 60%）
  viewRecs.forEach(product => {
    recMap.set(product.id, {
      ...product,
      recommendationScore: product.recommendationScore * 0.6
    })
  })

  // 添加基于购买的推荐（权重 100%，因为购买行为更强）
  purchaseRecs.forEach(product => {
    const existing = recMap.get(product.id)
    if (existing) {
      // 如果已存在，累加得分
      existing.recommendationScore += product.recommendationScore
      existing.recommendationReason = '基于您的浏览和购买记录推荐'
    } else {
      recMap.set(product.id, {
        ...product,
        recommendationScore: product.recommendationScore
      })
    }
  })

  // 如果推荐数量不足，补充热门商品
  if (recMap.size < limit) {
    const hotProducts = allProducts
      .filter(p => !recMap.has(p.id) && p.stock > 0)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit - recMap.size)

    hotProducts.forEach(product => {
      recMap.set(product.id, {
        ...product,
        recommendationScore: product.rating / 5 * 0.5, // 热门商品基础分
        recommendationReason: '热门推荐'
      })
    })
  }

  // 按得分排序并返回
  return Array.from(recMap.values())
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, limit)
}

/**
 * 获取热门商品（用于新用户）
 * @param {Array} allProducts - 所有商品列表
 * @param {number} limit - 推荐数量限制
 * @returns {Array} - 推荐商品列表
 */
const getHotRecommendations = (allProducts, limit = 10) => {
  return allProducts
    .filter(p => p.stock > 0)
    .map(product => ({
      ...product,
      recommendationScore: (product.rating / 5) * 0.7 + (product.stock > 50 ? 0.3 : 0), // 评分和库存权重
      recommendationReason: '热门商品'
    }))
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, limit)
}

export {
  calculateSimilarity,
  recommendByViewHistory,
  recommendByProduct,
  recommendByPurchaseHistory,
  getComprehensiveRecommendations,
  getHotRecommendations
}
