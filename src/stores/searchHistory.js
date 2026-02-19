import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

const STORAGE_KEY = 'shopping-mall-search-history'

export const useSearchHistoryStore = defineStore('searchHistory', () => {
  // 搜索历史记录
  const searchHistory = ref([])

  // 从 localStorage 加载历史记录
  const loadHistory = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        searchHistory.value = JSON.parse(saved)
      }
    } catch (error) {
      console.error('加载搜索历史失败:', error)
    }
  }

  // 保存到 localStorage
  const saveHistory = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(searchHistory.value))
    } catch (error) {
      console.error('保存搜索历史失败:', error)
    }
  }

  // 添加搜索历史
  const addHistory = (keyword) => {
    if (!keyword || !keyword.trim()) return

    const trimmedKeyword = keyword.trim()

    // 移除重复项（如果已存在，先删除）
    const index = searchHistory.value.indexOf(trimmedKeyword)
    if (index > -1) {
      searchHistory.value.splice(index, 1)
    }

    // 添加到开头
    searchHistory.value.unshift(trimmedKeyword)

    // 最多保留 10 条
    if (searchHistory.value.length > 10) {
      searchHistory.value = searchHistory.value.slice(0, 10)
    }

    saveHistory()
  }

  // 删除单条历史
  const removeHistory = (keyword) => {
    const index = searchHistory.value.indexOf(keyword)
    if (index > -1) {
      searchHistory.value.splice(index, 1)
      saveHistory()
    }
  }

  // 清空历史
  const clearHistory = () => {
    searchHistory.value = []
    saveHistory()
  }

  // 监听变化自动保存
  watch(searchHistory, () => {
    saveHistory()
  }, { deep: true })

  // 初始化
  loadHistory()

  return {
    searchHistory,
    addHistory,
    removeHistory,
    clearHistory
  }
})
