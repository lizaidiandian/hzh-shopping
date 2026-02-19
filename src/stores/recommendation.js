/**
 * 推荐商品 Store
 * 整合推荐算法和用户行为数据，提供统一的推荐接口
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useProductStore } from './product'
import { useUserBehaviorStore } from './userBehavior'
import {
  recommendByViewHistory,
  recommendByProduct,
  recommendByPurchaseHistory,
  getComprehensiveRecommendations,
  getHotRecommendations
} from '@/services/recommendationService'

export const useRecommendationStore = defineStore('recommendation', () => {
  // 当前推荐的商品列表
  const currentRecommendations = ref([])

  // 推荐类型
  const recommendationType = ref('comprehensive') // comprehensive, product, hot

  // 加载状态
  const loading = ref(false)

  /**
   * 获取个性化推荐（综合推荐）
   * @param {number} limit - 推荐数量
   */
  const getPersonalizedRecommendations = async (limit = 10) => {
    loading.value = true
    recommendationType.value = 'comprehensive'

    try {
      const productStore = useProductStore()
      const behaviorStore = useUserBehaviorStore()

      const allProducts = productStore.getAllProducts()

      // 构建用户行为数据
      const userBehavior = {
        viewedProducts: behaviorStore.viewHistory,
        purchasedProducts: behaviorStore.purchaseHistory
      }

      // 获取综合推荐
      const recommendations = getComprehensiveRecommendations(
        userBehavior,
        allProducts,
        limit
      )

      currentRecommendations.value = recommendations
      return recommendations
    } catch (error) {
      console.error('获取个性化推荐失败:', error)
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * 根据当前商品获取相似推荐
   * @param {Object} product - 当前商品
   * @param {number} limit - 推荐数量
   */
  const getProductRecommendations = async (product, limit = 8) => {
    if (!product) return []

    loading.value = true
    recommendationType.value = 'product'

    try {
      const productStore = useProductStore()
      const allProducts = productStore.getAllProducts()

      const recommendations = recommendByProduct(product, allProducts, limit)

      currentRecommendations.value = recommendations
      return recommendations
    } catch (error) {
      console.error('获取商品推荐失败:', error)
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * 获取热门推荐（用于新用户或无行为数据时）
   * @param {number} limit - 推荐数量
   */
  const getHotRecommendations = async (limit = 10) => {
    loading.value = true
    recommendationType.value = 'hot'

    try {
      const productStore = useProductStore()
      const allProducts = productStore.getAllProducts()

      const recommendations = getHotRecommendations(allProducts, limit)

      currentRecommendations.value = recommendations
      return recommendations
    } catch (error) {
      console.error('获取热门推荐失败:', error)
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * 获取基于浏览历史的推荐
   * @param {number} limit - 推荐数量
   */
  const getViewHistoryRecommendations = async (limit = 10) => {
    loading.value = true

    try {
      const productStore = useProductStore()
      const behaviorStore = useUserBehaviorStore()

      const allProducts = productStore.getAllProducts()
      const viewedProducts = behaviorStore.viewHistory

      const recommendations = recommendByViewHistory(
        viewedProducts,
        allProducts,
        limit
      )

      currentRecommendations.value = recommendations
      return recommendations
    } catch (error) {
      console.error('获取浏览历史推荐失败:', error)
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * 获取基于购买历史的推荐
   * @param {number} limit - 推荐数量
   */
  const getPurchaseHistoryRecommendations = async (limit = 10) => {
    loading.value = true

    try {
      const productStore = useProductStore()
      const behaviorStore = useUserBehaviorStore()

      const allProducts = productStore.getAllProducts()
      const purchasedProducts = behaviorStore.purchaseHistory

      const recommendations = recommendByPurchaseHistory(
        purchasedProducts,
        allProducts,
        limit
      )

      currentRecommendations.value = recommendations
      return recommendations
    } catch (error) {
      console.error('获取购买历史推荐失败:', error)
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * 智能推荐（自动选择最佳推荐策略）
   * @param {Object} context - 上下文信息 { currentProduct, limit }
   */
  const getSmartRecommendations = async (context = {}) => {
    const { currentProduct, limit = 10 } = context
    const behaviorStore = useUserBehaviorStore()

    // 优先级判断：
    // 1. 如果有当前商品，优先返回相似商品
    if (currentProduct) {
      return await getProductRecommendations(currentProduct, limit)
    }

    // 2. 如果有购买历史，基于购买历史推荐
    if (behaviorStore.purchaseHistory.length > 0) {
      return await getPurchaseHistoryRecommendations(limit)
    }

    // 3. 如果有浏览历史，基于浏览历史推荐
    if (behaviorStore.viewHistory.length > 0) {
      return await getViewHistoryRecommendations(limit)
    }

    // 4. 默认返回热门推荐
    return await getHotRecommendations(limit)
  }

  // 计算属性：是否有推荐数据
  const hasRecommendations = computed(() => {
    return currentRecommendations.value.length > 0
  })

  // 计算属性：推荐数量
  const recommendationsCount = computed(() => {
    return currentRecommendations.value.length
  })

  return {
    // 状态
    currentRecommendations,
    recommendationType,
    loading,

    // 计算属性
    hasRecommendations,
    recommendationsCount,

    // 方法
    getPersonalizedRecommendations,
    getProductRecommendations,
    getHotRecommendations,
    getViewHistoryRecommendations,
    getPurchaseHistoryRecommendations,
    getSmartRecommendations
  }
})
