<template>
  <header class="header">
    <div class="header-container">
      <!-- Logo -->
      <div class="logo" @click="router.push('/')">
        <h1>🛒 购物商城</h1>
      </div>

      <!-- 导航菜单 -->
      <nav class="nav">
        <el-menu mode="horizontal" :default-active="activeMenu" :router="true" class="nav-menu">
          <el-menu-item index="/">首页</el-menu-item>
          <el-menu-item index="/products">商品列表</el-menu-item>
        </el-menu>
      </nav>

      <!-- 搜索栏 -->
      <div class="search">
        <el-autocomplete
          v-model="searchKeyword"
          :fetch-suggestions="querySearch"
          placeholder="搜索商品"
          prefix-icon="Search"
          @select="handleSelect"
          @keyup.enter="handleSearch"
          :trigger-on-focus="false"
          clearable
          popper-class="search-autocomplete"
        >
          <template #suffix>
            <el-icon v-if="searchKeyword" @click="handleSearch" class="search-icon">
              <Search />
            </el-icon>
          </template>
          <template #default="{ item }">
            <div class="search-item">
              <span class="search-icon-small">🔍</span>
              <span class="search-text">{{ item.value }}</span>
              <span v-if="item.type === 'history'" class="search-type">历史</span>
            </div>
          </template>
        </el-autocomplete>
      </div>

      <!-- 用户操作区 -->
      <div class="user-actions">
        <!-- 收藏夹 -->
        <el-badge :value="favoritesStore.favoriteCount" :hidden="favoritesStore.favoriteCount === 0" class="cart-badge">
          <el-button :icon="Star" @click="router.push('/favorites')" circle title="收藏夹" />
        </el-badge>

        <!-- 浏览历史 -->
        <el-badge :value="historyCount" :hidden="historyCount === 0" class="cart-badge">
          <el-button :icon="Clock" @click="router.push('/history')" circle title="浏览历史" />
        </el-badge>

        <!-- 购物车 -->
        <el-badge :value="cartStore.totalQuantity" class="cart-badge">
          <el-button :icon="ShoppingCart" @click="router.push('/cart')" circle />
        </el-badge>

        <!-- 用户菜单 -->
        <el-dropdown v-if="userStore.isLoggedIn()">
          <el-avatar :src="userStore.userInfo?.avatar" />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="router.push('/user')">
                个人中心
              </el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <!-- 登录按钮 -->
        <el-button v-else type="primary" @click="router.push('/login')">
          登录
        </el-button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ShoppingCart, Clock, Search, Star } from '@element-plus/icons-vue'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import { useUserBehaviorStore } from '@/stores/userBehavior'
import { useSearchHistoryStore } from '@/stores/searchHistory'
import { useProductStore } from '@/stores/product'
import { useFavoritesStore } from '@/stores/favorites'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()
const userStore = useUserStore()
const behaviorStore = useUserBehaviorStore()
const searchHistoryStore = useSearchHistoryStore()
const productStore = useProductStore()
const favoritesStore = useFavoritesStore()

const searchKeyword = ref('')

const activeMenu = computed(() => route.path)

// 浏览历史数量
const historyCount = computed(() => behaviorStore.viewHistory.length)

// 防抖定时器
let debounceTimer = null

// 搜索联想查询（带防抖）
const querySearch = (queryString, cb) => {
  // 清除之前的定时器
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  // 防抖延迟 300ms
  debounceTimer = setTimeout(() => {
    const suggestions = []

    // 如果有输入关键词，先搜索商品
    if (queryString && queryString.trim()) {
      const products = productStore.searchProducts(queryString.trim())
      // 取前 5 个匹配的商品
      products.slice(0, 5).forEach(product => {
        suggestions.push({
          value: product.name,
          type: 'product',
          id: product.id
        })
      })
    }

    // 添加搜索历史（最多 3 条）
    const historySuggestions = searchHistoryStore.searchHistory
      .filter(keyword => !queryString || keyword.toLowerCase().includes(queryString.toLowerCase()))
      .slice(0, 3)
      .map(keyword => ({
        value: keyword,
        type: 'history'
      }))

    // 合并建议（商品在前，历史在后）
    const allSuggestions = [...suggestions, ...historySuggestions]

    cb(allSuggestions)
  }, 300)
}

// 选择联想项
const handleSelect = (item) => {
  searchKeyword.value = item.value
  performSearch(item.value)
}

// 处理搜索
const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    performSearch(searchKeyword.value.trim())
  }
}

// 执行搜索
const performSearch = (keyword) => {
  // 添加到搜索历史
  searchHistoryStore.addHistory(keyword)

  // 跳转到商品列表页，带上搜索参数
  router.push({
    path: '/products',
    query: { search: keyword }
  })

  ElMessage.success(`搜索: ${keyword}`)
}

// 处理退出登录
const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.header {
  width: 100%;
  max-width: 1580px;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  transition: all 0.3s;
}

.header:hover {
  box-shadow: 0 6px 30px rgba(0, 0, 0, 0.12);
}

.header-container {
  width: 100%;
  max-width: 1580px;
  margin: 0 auto;
  padding: 0 40px;
  display: flex;
  align-items: center;
  gap: 30px;
  height: 70px;
}

.logo {
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.3s;
}

.logo:hover {
  transform: scale(1.05);
}

.logo h1 {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav {
  flex: 1;
}

.nav-menu {
  border-bottom: none;
  background: transparent;
}

:deep(.el-menu-item) {
  font-size: 16px;
  font-weight: 500;
  color: #606266;
  border-bottom: 2px solid transparent;
  transition: all 0.3s;
}

:deep(.el-menu-item:hover) {
  color: #667eea;
  background: transparent;
}

:deep(.el-menu-item.is-active) {
  color: #667eea;
  border-bottom-color: #667eea;
  background: transparent;
}

.search {
  width: 320px;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-shrink: 0;
}

.cart-badge :deep(.el-button) {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #f5f7fa;
  border: none;
  color: #606266;
  transition: all 0.3s;
}

.cart-badge :deep(.el-button:hover) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  transform: translateY(-2px);
}

:deep(.el-avatar) {
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s;
}

:deep(.el-avatar:hover) {
  border-color: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

:deep(.el-dropdown-menu__item:hover) {
  background: #ecf5ff;
  color: #667eea;
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 20px;
  padding: 10px 28px;
  font-weight: 600;
  transition: all 0.3s;
}

:deep(.el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

/* 搜索联想样式 */
.search-icon {
  cursor: pointer;
  transition: all 0.3s;
}

.search-icon:hover {
  color: #667eea;
  transform: scale(1.1);
}

.search-autocomplete .search-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  cursor: pointer;
  transition: all 0.2s;
}

.search-autocomplete .search-item:hover {
  background: #f5f7fa;
  border-radius: 8px;
}

.search-icon-small {
  font-size: 16px;
  opacity: 0.6;
}

.search-text {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

.search-type {
  font-size: 12px;
  color: #909399;
  background: #f5f7fa;
  padding: 2px 8px;
  border-radius: 4px;
}

:deep(.el-autocomplete) {
  width: 100%;
}

:deep(.el-autocomplete .el-input__wrapper) {
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e4e7ed;
  transition: all 0.3s;
}

:deep(.el-autocomplete .el-input__wrapper:hover) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

:deep(.el-autocomplete .el-input__wrapper.is-focus) {
  border-color: #667eea;
  box-shadow: 0 4px 16px rgba(102, 126, 234, 0.2);
}
</style>
