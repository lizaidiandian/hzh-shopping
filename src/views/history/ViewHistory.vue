<template>
  <div class="view-history">
    <div class="container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1>浏览历史</h1>
        <p class="subtitle">最近浏览的商品记录</p>
        <el-button v-if="viewHistory.length > 0" type="danger" plain @click="handleClearHistory">
          清空历史
        </el-button>
      </div>

      <!-- 空状态 -->
      <el-empty v-if="viewHistory.length === 0" description="暂无浏览历史">
        <el-button type="primary" @click="router.push('/products')">
          去逛逛
        </el-button>
      </el-empty>

      <!-- 浏览历史列表 -->
      <div v-else>
        <!-- 统计信息 -->
        <el-card class="stats-card">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ viewHistory.length }}</div>
                <div class="stat-label">浏览商品数</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ uniqueCategories }}</div>
                <div class="stat-label">涉及分类</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ totalViewCount }}</div>
                <div class="stat-label">总浏览次数</div>
              </div>
            </el-col>
          </el-row>
        </el-card>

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
          <el-row :gutter="20">
            <el-col :span="6" v-for="product in viewHistory" :key="product.id">
              <div class="history-card" @click="goToProduct(product.id)">
                <div class="time-badge" v-if="product.viewTime">
                  {{ formatTime(product.viewTime) }}
                </div>
                <img :src="product.image" :alt="product.name" />
                <h3>{{ product.name }}</h3>
                <p class="price">¥{{ product.price }}</p>
                <div class="meta">
                  <span class="category">{{ product.category }}</span>
                  <span class="views" v-if="product.viewCount">
                    浏览 {{ product.viewCount }} 次
                  </span>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserBehaviorStore } from '@/stores/userBehavior'
import { ElMessageBox, ElMessage } from 'element-plus'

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

// 清空历史
const handleClearHistory = () => {
  ElMessageBox.confirm(
    '确定要清空所有浏览历史吗？此操作不可恢复。',
    '清空确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(() => {
      behaviorStore.clearViewHistory()
      viewHistory.value = []
      ElMessage.success('浏览历史已清空')
    })
    .catch(() => {})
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

.page-header {
  text-align: center;
  margin-bottom: 40px;
  position: relative;
}

.page-header h1 {
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  font-size: 18px;
  color: #909399;
  margin-bottom: 24px;
}

.page-header :deep(.el-button) {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

.stats-card {
  margin-bottom: 24px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.stats-card :deep(.el-card__body) {
  padding: 30px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
  transition: transform 0.3s;
}

.stat-item:hover {
  transform: translateY(-4px);
}

.stat-value {
  font-size: 36px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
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
  padding: 30px;
}

.history-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  position: relative;
  margin-bottom: 20px;
  border: 2px solid transparent;
}

.history-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.25);
  border-color: #667eea;
}

.time-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  z-index: 10;
  backdrop-filter: blur(10px);
}

.history-card img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.history-card:hover img {
  transform: scale(1.05);
}

.history-card h3 {
  padding: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-card .price {
  padding: 0 12px;
  color: #ff4757;
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.history-card .meta {
  padding: 8px 12px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.history-card .category {
  color: #909399;
  font-weight: 500;
}

.history-card .views {
  color: #67c23a;
  font-weight: 600;
}
</style>
