import { ref, onMounted, onUnmounted } from 'vue'

/**
 * 移动端检测 composable
 * 结合窗口宽度和 User Agent 检测
 */
export function useIsMobile() {
  // 响应式宽度检测（默认 768px 断点）
  const isMobileWidth = ref(window.innerWidth <= 768)

  // User Agent 检测（真正的移动设备）
  const isMobileDevice = ref(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent))

  // 综合判断：宽度 <= 768px 或者是真正的移动设备
  const isMobile = ref(isMobileWidth.value || isMobileDevice.value)

  // 更新检测
  const updateIsMobile = () => {
    isMobileWidth.value = window.innerWidth <= 768
    isMobile.value = isMobileWidth.value || isMobileDevice.value
  }

  // 监听窗口大小变化
  onMounted(() => {
    window.addEventListener('resize', updateIsMobile)
  })

  // 清理监听
  onUnmounted(() => {
    window.removeEventListener('resize', updateIsMobile)
  })

  return {
    isMobile,
    isMobileWidth,
    isMobileDevice
  }
}
