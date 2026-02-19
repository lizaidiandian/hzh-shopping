import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'shopping-mall-favorites'

export const useFavoritesStore = defineStore('favorites', () => {
  // 收藏列表（存储商品 ID）
  const favoriteIds = ref([])

  // 从 localStorage 加载收藏
  const loadFavorites = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        favoriteIds.value = JSON.parse(saved)
      }
    } catch (error) {
      console.error('加载收藏夹失败:', error)
    }
  }

  // 保存到 localStorage
  const saveFavorites = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds.value))
    } catch (error) {
      console.error('保存收藏夹失败:', error)
    }
  }

  // 添加收藏
  const addFavorite = (productId) => {
    const id = parseInt(productId)
    if (!favoriteIds.value.includes(id)) {
      favoriteIds.value.push(id)
      saveFavorites()
      return true
    }
    return false
  }

  // 取消收藏
  const removeFavorite = (productId) => {
    const id = parseInt(productId)
    const index = favoriteIds.value.indexOf(id)
    if (index > -1) {
      favoriteIds.value.splice(index, 1)
      saveFavorites()
      return true
    }
    return false
  }

  // 切换收藏状态
  const toggleFavorite = (productId) => {
    const id = parseInt(productId)
    const index = favoriteIds.value.indexOf(id)
    if (index > -1) {
      favoriteIds.value.splice(index, 1)
      saveFavorites()
      return false // 已取消收藏
    } else {
      favoriteIds.value.push(id)
      saveFavorites()
      return true // 已添加收藏
    }
  }

  // 检查是否已收藏
  const isFavorite = (productId) => {
    return favoriteIds.value.includes(parseInt(productId))
  }

  // 清空收藏
  const clearFavorites = () => {
    favoriteIds.value = []
    saveFavorites()
  }

  // 收藏数量
  const favoriteCount = computed(() => favoriteIds.value.length)

  // 初始化
  loadFavorites()

  return {
    favoriteIds,
    favoriteCount,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    clearFavorites
  }
})
