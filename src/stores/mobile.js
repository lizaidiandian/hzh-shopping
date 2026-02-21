import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * 移动端全局状态管理
 */
export const useMobileStore = defineStore('mobile', () => {
  // 只根据窗口宽度检测（768px 断点）
  const isMobile = ref(window.innerWidth <= 768)

  // 更新检测
  const updateIsMobile = () => {
    isMobile.value = window.innerWidth <= 768
  }

  // 初始化监听（只调用一次）
  const init = () => {
    window.addEventListener('resize', updateIsMobile)
  }

  // 清理监听
  const destroy = () => {
    window.removeEventListener('resize', updateIsMobile)
  }

  return {
    isMobile,
    init,
    destroy
  }
})
