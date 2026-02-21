<template>
  <div class="view-history">
    <div class="container">
      <!-- 页面标题 -->
      <el-button class="back-btn" @click="router.back()">
        <span class="back-icon">←</span> 返回
      </el-button>
      <div class="page-header">
        <h1>浏览历史</h1>
        <p class="subtitle">最近浏览的商品记录</p>
      </div>

      <!-- 空状态 -->
      <el-empty v-if="viewHistory.length === 0" description="暂无浏览历史">
        <el-button type="primary" @click="router.push('/products')">
          去逛逛
        </el-button>
      </el-empty>

      <!-- 浏览历史列表 -->
      <div v-else>
        <!-- 热门分类 -->
        <el-card class="categories-card" v-if="topCategories.length > 0">
          <h3>您最关注的分类</h3>
          <div class="category-tags">
            <el-tag
              v-for="(category, index) in topCategories"
              :key="category"
              :type="getTagType(index)"
              size="large"
              effect="plain"
            >
              {{ category }}
            </el-tag>
          </div>
        </el-card>

        <!-- 商品列表 -->
        <el-card class="products-card">
          <div class="history-list">
            <div class="history-item" v-for="product in viewHistory" :key="product.id" @click="goToProduct(product.id)">
              <img :src="product.image" :alt="product.name" class="product-thumb" />
              <div class="product-info">
                <h3>{{ product.name }}</h3>
                <p class="price">¥{{ product.price }}</p>
              </div>
              <div class="product-meta">
                <span class="time-badge" v-if="product.viewTime">
                  {{ formatTime(product.viewTime) }}
                </span>
                <span class="views" v-if="product.viewCount">
                  浏览 {{ product.viewCount }} 次
                </span>
              </div>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserBehaviorStore } from '@/stores/userBehavior'

const router = useRouter()
const behaviorStore = useUserBehaviorStore()

const viewHistory = ref([])

// 计算唯一分类数量
const uniqueCategories = computed(() => {
  const categories = new Set(viewHistory.value.map(p => p.category))
  return categories.size
})

// 计算总浏览次数
const totalViewCount = computed(() => {
  return viewHistory.value.reduce((sum, p) => sum + (p.viewCount || 1), 0)
})

// 获取热门分类
const topCategories = computed(() => {
  return behaviorStore.getTopViewedCategories(5)
})

// 格式化时间
const formatTime = (timestamp) => {
  const now = Date.now()
  const diff = now - timestamp

  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  const date = new Date(timestamp)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

// 获取标签类型
const getTagType = (index) => {
  const types = ['', 'success', 'warning', 'danger', 'info']
  return types[index % types.length]
}

// 跳转到商品详情
const goToProduct = (id) => {
  router.push(`/product/${id}`)
}

onMounted(() => {
  viewHistory.value = behaviorStore.getRecentViewedProducts(100)
})
</script>

<style scoped>
.view-history {
  min-height: calc(100vh - 120px);
  padding: 40px 0;
  background: #f5f7fa;
}

.container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
}

.back-btn {
  padding: 8px 16px;
  font-size: 14px;
  border: 2px solid #667eea;
  color: #667eea;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 16px;
}

.back-btn:hover {
  background: #667eea;
  color: #fff;
  transform: translateX(-2px);
}

.back-icon {
  font-size: 16px;
  font-weight: 700;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 8px;
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.categories-card {
  margin-bottom: 24px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.categories-card :deep(.el-card__body) {
  padding: 24px;
}

.categories-card h3 {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 16px;
  color: #303133;
}

.category-tags {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.category-tags :deep(.el-tag) {
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 600;
  border-radius: 20px;
}

.products-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.products-card :deep(.el-card__body) {
  padding: 20px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.history-item:hover {
  background: #e9ecef;
  transform: translateX(4px);
}

.product-thumb {
  width: 30px;
  height: 30px;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
}

.product-info {
  flex: 1;
  min-width: 0;
}

.product-info h3 {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-info .price {
  color: #ff4757;
  font-size: 16px;
  font-weight: 700;
  margin: 0;
}

.product-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  flex-shrink: 0;
}

.time-badge {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.views {
  color: #67c23a;
  font-size: 12px;
  font-weight: 600;
}
</style>
