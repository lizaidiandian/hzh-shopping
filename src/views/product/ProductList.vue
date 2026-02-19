<template>
  <div class="product-list">
    <div class="container">
      <!-- 返回顶部按钮 -->
      <BackToTop />
      <!-- 筛选栏 -->
      <el-card class="filter-bar">
        <el-row :gutter="20" align="middle">
          <el-col :span="6">
            <span class="label">分类：</span>
            <el-select v-model="productStore.currentCategory" placeholder="选择分类">
              <el-option v-for="category in productStore.getCategories()" :key="category" :label="category"
                :value="category" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <span class="label">排序：</span>
            <el-select v-model="productStore.sortBy" placeholder="排序方式">
              <el-option label="默认排序" value="default" />
              <el-option label="价格从低到高" value="price_asc" />
              <el-option label="价格从高到低" value="price_desc" />
              <el-option label="评分最高" value="rating" />
              <el-option label="库存最多" value="stock" />
            </el-select>
          </el-col>
          <el-col :span="12">
            <span class="label">商品名称：</span>
            <el-input v-model="productStore.searchKeyword" placeholder="搜索商品" clearable />
          </el-col>
        </el-row>
      </el-card>

      <!-- 商品列表 -->
      <el-row :gutter="20" class="products">
        <el-col :span="6" v-for="product in productStore.getFilteredProducts()" :key="product.id">
          <el-card class="product-card" @click="goToProductDetail(product)">
            <div class="product-image-wrapper">
              <img :src="product.image" :alt="product.name" />
              <div class="tags-wrapper" v-if="product.tags && product.tags.length > 0">
                <span v-for="tag in product.tags" :key="tag" class="tag" :class="getTagClass(tag)">
                  {{ tag }}
                </span>
              </div>
            </div>
            <h3>{{ product.name }}</h3>
            <p class="desc">{{ product.description }}</p>
            <div class="info">
              <span class="price">¥{{ product.price }}</span>
              <span class="stock">库存: {{ product.stock }}</span>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 空状态 -->
      <el-empty v-if="productStore.getFilteredProducts().length === 0" description="暂无商品" />
    </div>
  </div>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'  // useRouter：使用路由器
import { useProductStore } from '@/stores/product'  // useProductStore：使用商品状态管理
import { useUserBehaviorStore } from '@/stores/userBehavior'  // useUserBehaviorStore：用户行为追踪
import { onMounted, watch } from 'vue'
import BackToTop from '@/components/common/BackToTop.vue'

const router = useRouter()  // router：路由器实例
const route = useRoute()  // route：当前路由
const productStore = useProductStore()  // productStore：商品状态管理实例
const behaviorStore = useUserBehaviorStore()  // behaviorStore：用户行为追踪实例

// 从 URL 参数读取搜索关键词
onMounted(() => {
  const searchKeyword = route.query.search
  if (searchKeyword) {
    productStore.searchKeyword = searchKeyword
  }
})

// 监听路由变化，更新搜索关键词
watch(() => route.query.search, (newKeyword) => {
  if (newKeyword !== undefined) {
    productStore.searchKeyword = newKeyword || ''
  }
})

// TODO: 跳转到商品详情（goTo：跳转到，detail：详情）
const goToProductDetail = (product) => {
  // 记录浏览行为 - 点击商品时立即记录
  behaviorStore.addToViewHistory(product)
  behaviorStore.trackClick(product)

  // 跳转到详情页
  router.push(`/product/${product.id}`)
}

// 获取标签样式类
const getTagClass = (tag) => {
  const tagMap = {
    '新品': 'tag-new',
    '热销': 'tag-hot',
    '促销': 'tag-sale',
    '好评': 'tag-good',
    '库存紧张': 'tag-low-stock'
  }
  return tagMap[tag] || 'tag-default'
}
</script>

<style scoped>
.product-list {
  min-height: calc(100vh - 120px);
  min-width: 1200px;
  padding: 40px 0;
  background: #f5f7fa;
}

.container {
  width: 100%;
  min-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.filter-bar {
  margin-bottom: 30px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.el-card__body) {
  padding: 24px;
}

.label {
  margin-right: 10px;
  font-weight: 600;
  color: #606266;
}

.products {
  margin-bottom: 30px;
}

.product-card {
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
  border-radius: 16px;
  border: none;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.product-card:hover {
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
}

:deep(.product-card .el-card__body) {
  padding: 0;
}

.product-image-wrapper {
  position: relative;
  overflow: hidden;
}

.product-card img {
  width: 100%;
  height: 220px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.tags-wrapper {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  z-index: 10;
}

.tag {
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  animation: tagSlideIn 0.3s ease;
}

@keyframes tagSlideIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.tag-new {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.tag-hot {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.tag-sale {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff4757 100%);
}

.tag-good {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.tag-low-stock {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.tag-default {
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
}

.product-card h3 {
  margin: 16px 16px 12px;
  font-size: 17px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.desc {
  color: #909399;
  font-size: 13px;
  margin: 0 16px 12px;
  height: 40px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.5;
}

.info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0 16px 16px;
}

.price {
  color: #ff4757;
  font-size: 24px;
  font-weight: 700;
  display: flex;
  align-items: baseline;
}

.price::before {
  content: '¥';
  font-size: 14px;
  margin-right: 2px;
}

.stock {
  color: #67c23a;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.stock::before {
  content: '📦';
  font-size: 14px;
}

:deep(.el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}
</style>
