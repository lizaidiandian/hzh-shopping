<script setup>
import { ref, watch, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useMobileStore } from './stores/mobile'
import Header from './components/layout/Header.vue'
import Footer from './components/layout/Footer.vue'
import TabBar from './components/layout/TabBar.vue'

const route = useRoute()
const mobileStore = useMobileStore()
const isMobile = computed(() => mobileStore.isMobile)
const isTabPage = ref(false)

const checkTabPage = () => {
  // 移动端的主标签页
  const tabPages = ['/', '/products', '/cart', '/user']
  isTabPage.value = tabPages.some(path => route.path === path || route.path.startsWith(path + '/'))
}

// 监听路由变化
watch(() => route.path, () => {
  checkTabPage()
})

onMounted(() => {
  checkTabPage()
  mobileStore.init()
})

onUnmounted(() => {
  mobileStore.destroy()
})
</script>

<template>
  <div id="app" :class="{ 'mobile-app': isMobile }">
    <!-- 桌面端布局 -->
    <template v-if="!isMobile">
      <Header />
      <main class="main-content">
        <router-view />
      </main>
      <Footer />
    </template>

    <!-- 移动端App布局 -->
    <template v-else>
      <main class="mobile-content" :class="{ 'with-tabbar': isTabPage }">
        <router-view />
      </main>
      <TabBar v-if="isTabPage" />
    </template>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #FEF7F7;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 桌面端样式 */
.main-content {
  flex: 1;
  width: 100%;
  max-width: 1580px;
  margin: 0 auto;
  padding: 0 16px;
}

/* 移动端App样式 */
.mobile-content {
  flex: 1;
  width: 100%;
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 0;
}

.mobile-content.with-tabbar {
  padding-bottom: 60px;
}

/* 移动端App容器 */
#app.mobile-app {
  background: #f5f5f5;
}

#app.mobile-app .mobile-content {
  background: #f5f5f5;
}

/* 适配安全区域 */
@supports (padding-bottom: env(safe-area-inset-bottom)) {
  .tab-bar {
    padding-bottom: env(safe-area-inset-bottom);
    height: calc(60px + env(safe-area-inset-bottom));
  }

  .mobile-content.with-tabbar {
    padding-bottom: calc(60px + env(safe-area-inset-bottom));
  }
}
</style>
