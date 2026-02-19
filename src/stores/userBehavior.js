/**
 * 用户行为追踪 Store
 * 用于记录用户的浏览、点击、购买等行为，为智能推荐提供数据支持
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserBehaviorStore = defineStore('userBehavior', () => {
  // 浏览历史（记录用户浏览过的商品）
  const viewHistory = ref([])

  // 购买历史（记录用户购买过的商品）
  const purchaseHistory = ref([])

  // 搜索历史（记录用户搜索过的关键词）
  const searchHistory = ref([])

  // 点击记录（记录用户点击过的商品，可用于分析兴趣）
  const clickHistory = ref([])

  // 最大历史记录数量
  const MAX_VIEW_HISTORY = 100
  const MAX_SEARCH_HISTORY = 20
  const MAX_CLICK_HISTORY = 200

  /**
   * 添加商品到浏览历史
   * @param {Object} product - 商品对象
   */
  const addToViewHistory = (product) => {
    if (!product) return

    // 移除已存在的相同商品（避免重复）
    const existingIndex = viewHistory.value.findIndex(p => p.id === product.id)
    if (existingIndex !== -1) {
      viewHistory.value.splice(existingIndex, 1)
    }

    // 添加到开头（最新的在前面）
    viewHistory.value.unshift({
      ...product,
      viewTime: Date.now(), // 记录浏览时间
      viewCount: (viewHistory.value.find(p => p.id === product.id)?.viewCount || 0) + 1
    })

    // 限制历史记录数量
    if (viewHistory.value.length > MAX_VIEW_HISTORY) {
      viewHistory.value = viewHistory.value.slice(0, MAX_VIEW_HISTORY)
    }

    // 持久化到 localStorage
    saveToLocalStorage()
  }

  /**
   * 添加商品到购买历史
   * @param {Object} product - 商品对象
   */
  const addToPurchaseHistory = (product) => {
    if (!product) return

    // 移除已存在的相同商品
    const existingIndex = purchaseHistory.value.findIndex(p => p.id === product.id)
    if (existingIndex !== -1) {
      purchaseHistory.value.splice(existingIndex, 1)
    }

    // 添加到开头
    purchaseHistory.value.unshift({
      ...product,
      purchaseTime: Date.now()
    })

    // 持久化到 localStorage
    saveToLocalStorage()
  }

  /**
   * 添加搜索关键词到搜索历史
   * @param {string} keyword - 搜索关键词
   */
  const addSearchHistory = (keyword) => {
    if (!keyword || !keyword.trim()) return

    const trimmedKeyword = keyword.trim()

    // 移除已存在的相同关键词
    const existingIndex = searchHistory.value.findIndex(k => k === trimmedKeyword)
    if (existingIndex !== -1) {
      searchHistory.value.splice(existingIndex, 1)
    }

    // 添加到开头
    searchHistory.value.unshift(trimmedKeyword)

    // 限制历史记录数量
    if (searchHistory.value.length > MAX_SEARCH_HISTORY) {
      searchHistory.value = searchHistory.value.slice(0, MAX_SEARCH_HISTORY)
    }

    // 持久化到 localStorage
    saveToLocalStorage()
  }

  /**
   * 记录商品点击
   * @param {Object} product - 商品对象
   */
  const trackClick = (product) => {
    if (!product) return

    // 查找是否已有该商品的点击记录
    const existingRecord = clickHistory.value.find(r => r.id === product.id)

    if (existingRecord) {
      // 增加点击次数
      existingRecord.clickCount++
      existingRecord.lastClickTime = Date.now()
    } else {
      // 添加新的点击记录
      clickHistory.value.unshift({
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        clickCount: 1,
        firstClickTime: Date.now(),
        lastClickTime: Date.now()
      })
    }

    // 限制历史记录数量
    if (clickHistory.value.length > MAX_CLICK_HISTORY) {
      clickHistory.value = clickHistory.value.slice(0, MAX_CLICK_HISTORY)
    }

    // 持久化到 localStorage
    saveToLocalStorage()
  }

  /**
   * 获取最近浏览的商品
   * @param {number} limit - 数量限制
   * @returns {Array} - 最近浏览的商品列表
   */
  const getRecentViewedProducts = (limit = 10) => {
    return viewHistory.value.slice(0, limit)
  }

  /**
   * 获取浏览最多的商品类别
   * @param {number} limit - 数量限制
   * @returns {Array} - 类别列表（按浏览次数排序）
   */
  const getTopViewedCategories = (limit = 5) => {
    const categoryCount = {}

    viewHistory.value.forEach(product => {
      const category = product.category
      categoryCount[category] = (categoryCount[category] || 0) + 1
    })

    return Object.entries(categoryCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(entry => entry[0])
  }

  /**
   * 清除浏览历史
   */
  const clearViewHistory = () => {
    viewHistory.value = []
    saveToLocalStorage()
  }

  /**
   * 清除搜索历史
   */
  const clearSearchHistory = () => {
    searchHistory.value = []
    saveToLocalStorage()
  }

  /**
   * 保存到 localStorage
   */
  const saveToLocalStorage = () => {
    try {
      const data = {
        viewHistory: viewHistory.value,
        purchaseHistory: purchaseHistory.value,
        searchHistory: searchHistory.value,
        clickHistory: clickHistory.value
      }
      localStorage.setItem('userBehavior', JSON.stringify(data))
    } catch (error) {
      console.error('保存用户行为数据失败:', error)
    }
  }

  /**
   * 从 localStorage 加载
   */
  const loadFromLocalStorage = () => {
    try {
      const data = localStorage.getItem('userBehavior')
      if (data) {
        const parsed = JSON.parse(data)
        viewHistory.value = parsed.viewHistory || []
        purchaseHistory.value = parsed.purchaseHistory || []
        searchHistory.value = parsed.searchHistory || []
        clickHistory.value = parsed.clickHistory || []
      }
    } catch (error) {
      console.error('加载用户行为数据失败:', error)
    }
  }

  // 初始化时加载数据
  loadFromLocalStorage()

  return {
    // 状态
    viewHistory,
    purchaseHistory,
    searchHistory,
    clickHistory,

    // 方法
    addToViewHistory,
    addToPurchaseHistory,
    addSearchHistory,
    trackClick,
    getRecentViewedProducts,
    getTopViewedCategories,
    clearViewHistory,
    clearSearchHistory,
    saveToLocalStorage,
    loadFromLocalStorage
  }
})
