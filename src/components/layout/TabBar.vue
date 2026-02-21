<template>
  <div class="tab-bar" v-show="isMobile">
    <div
      v-for="item in tabs"
      :key="item.path"
      :class="['tab-item', { active: isActive(item.path) }]"
      @click="handleTabClick(item.path)"
    >
      <div class="tab-icon">
        <component :is="item.icon" />
      </div>
      <span class="tab-label">{{ item.label }}</span>
      <el-badge
        v-if="item.badge !== undefined && item.badge > 0"
        :value="item.badge"
        class="tab-badge"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  House,
  ShoppingBag,
  ShoppingCart,
  User
} from '@element-plus/icons-vue'
import { useCartStore } from '@/stores/cart'
import { useFavoritesStore } from '@/stores/favorites'
import { useUserBehaviorStore } from '@/stores/userBehavior'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()
const favoritesStore = useFavoritesStore()
const behaviorStore = useUserBehaviorStore()

// 判断是否为移动端
const isMobile = computed(() => {
  return window.innerWidth <= 768
})

const tabs = computed(() => [
  {
    path: '/',
    label: '首页',
    icon: House
  },
  {
    path: '/products',
    label: '商品',
    icon: ShoppingBag
  },
  {
    path: '/cart',
    label: '购物车',
    icon: ShoppingCart,
    badge: cartStore.totalQuantity
  },
  {
    path: '/user',
    label: '我的',
    icon: User
  }
])

const isActive = (path) => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}

const handleTabClick = (path) => {
  router.push(path)
}
</script>

<style scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: #fff;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  padding-bottom: env(safe-area-inset-bottom);
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 0;
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
}

.tab-icon {
  font-size: 22px;
  width: 22px;
  height: 22px;
  color: #909399;
  margin-bottom: 4px;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-icon :deep(svg) {
  width: 100%;
  height: 100%;
}

.tab-label {
  font-size: 12px;
  color: #909399;
  transition: all 0.3s;
}

.tab-item.active .tab-icon {
  color: #667eea;
  transform: scale(1.1);
}

.tab-item.active .tab-label {
  color: #667eea;
  font-weight: 600;
}

.tab-badge {
  position: absolute;
  top: 4px;
  right: 20%;
}

:deep(.tab-badge .el-badge__content) {
  background: #ff4757;
  border: 2px solid #fff;
}
</style>
