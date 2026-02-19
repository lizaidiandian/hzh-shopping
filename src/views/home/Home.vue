<template>
  <div class="home">
    <el-carousel height="500px" class="banner">
      <el-carousel-item v-for="item in banners" :key="item.id">
        <div class="banner-item" :style="{ background: item.color }">
          <h2>{{ item.title }}</h2>
          <p>{{ item.desc }}</p>
        </div>
      </el-carousel-item>
    </el-carousel>

    <div class="container">
      <!-- 个性化推荐 -->
      <div class="section" v-if="personalizedProducts.length > 0">
        <h2>为您推荐</h2>
        <p class="section-subtitle">基于您的浏览和购买历史智能推荐</p>
        <el-row :gutter="20">
          <el-col :span="6" v-for="product in personalizedProducts" :key="product.id">
            <el-card class="product-card recommendation-card" @click="goToProductDetail(product.id)">
              <div class="recommendation-badge" v-if="product.recommendationScore">
                {{ (product.recommendationScore * 100).toFixed(0) }}% 匹配
              </div>
              <img :src="product.image" :alt="product.name" />
              <h3>{{ product.name }}</h3>
              <p class="price">¥{{ product.price }}</p>
              <p class="recommendation-reason">{{ product.recommendationReason }}</p>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <div class="section">
        <h2>热门商品</h2>
        <el-row :gutter="20">
          <el-col :span="6" v-for="product in hotProducts" :key="product.id">
            <el-card class="product-card" @click="router.push(`/product/${product.id}`)">
              <img :src="product.image" :alt="product.name" />
              <h3>{{ product.name }}</h3>
              <p class="price">¥{{ product.price }}</p>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'  // ref：响应式引用（reactive reference）
import { useRouter } from 'vue-router'  // useRouter：使用路由器
import { useProductStore } from '@/stores/product'  // useProductStore：使用商品状态管理
import { useRecommendationStore } from '@/stores/recommendation'  // useRecommendationStore：推荐状态管理

const router = useRouter()  // router：路由器实例
const productStore = useProductStore()  // productStore：商品状态管理实例
const recommendationStore = useRecommendationStore()  // recommendationStore：推荐状态管理实例

const banners = ref([  // banners：轮播图（banner：横幅/轮播图）
  { id: 1, title: '新品上市', desc: 'iPhone 15 Pro Max 震撼来袭', color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },  // title：标题，desc：描述，color：颜色
  { id: 2, title: '限时优惠', desc: '全场商品 8 折起', color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { id: 3, title: '会员专享', desc: '注册即送 100 元优惠券', color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }
])

const hotProducts = ref([])  // hotProducts：热门商品列表（hot：热门的）
const personalizedProducts = ref([])  // personalizedProducts：个性化推荐商品列表

// TODO: 获取热门商品（get：获取，hotProducts：热门商品）
const getHotProducts = () => {
  hotProducts.value = productStore.products.slice(0, 8)  // slice：切片（截取数组的一部分）
}

/**
 * 获取个性化推荐
 */
const getPersonalizedProducts = async () => {
  const recs = await recommendationStore.getSmartRecommendations({ limit: 8 })
  personalizedProducts.value = recs
}

// 组件挂载时获取数据
onMounted(() => {
  getHotProducts()
  getPersonalizedProducts()
})

// TODO: 跳转到商品详情（goTo：跳转到，detail：详情）
const goToProductDetail = (id) => {  // id：商品ID
  router.push(`/product/${id}`)  // push：推送路由（跳转页面）
}
</script>

<style scoped>
.home {
  min-height: calc(100vh - 60px);
  min-width: 1200px;
  background: #f5f7fa;
}

.banner {
  margin-bottom: 40px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.banner-item {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #fff;
  position: relative;
  overflow: hidden;
}

.banner-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.1);
  z-index: 0;
}

.banner-item h2 {
  font-size: 56px;
  font-weight: 700;
  margin-bottom: 20px;
  position: relative;
  z-index: 1;
  text-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}

.banner-item p {
  font-size: 28px;
  font-weight: 300;
  position: relative;
  z-index: 1;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.container {
  width: 100%;
  min-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.section {
  margin-bottom: 60px;
  min-width: 1200px;
}

.section h2 {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 12px;
  text-align: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.section-subtitle {
  text-align: center;
  font-size: 16px;
  color: #909399;
  margin-bottom: 32px;
  font-weight: 500;
}

.product-card {
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  border: none;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.product-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.15);
}

.product-card :deep(.el-card__body) {
  padding: 0;
}

.product-card img {
  width: 100%;
  height: 240px;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.product-card:hover img {
  transform: scale(1.05);
}

.product-card h3 {
  margin: 16px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.price {
  color: #ff4757;
  font-size: 24px;
  font-weight: 700;
  margin: 0 16px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.price::before {
  content: '¥';
  font-size: 16px;
}

/* 推荐卡片样式 */
.recommendation-card {
  position: relative;
  border: 2px solid transparent;
  background: linear-gradient(#fff, #fff) padding-box,
              linear-gradient(135deg, #667eea 0%, #764ba2 100%) border-box;
}

.recommendation-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  z-index: 10;
}

.recommendation-reason {
  padding: 0 16px 12px;
  font-size: 13px;
  color: #909399;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
