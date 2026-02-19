<template>
  <div class="product-detail">
    <div class="container" v-if="product">
      <!-- 返回按钮 -->
      <div class="back-button-wrapper">
        <el-button @click="goBack" class="back-button" circle>
          <el-icon class="back-icon">
            <ArrowLeft />
          </el-icon>
        </el-button>
        <span class="back-text">返回</span>
      </div>

      <el-card>
        <el-row :gutter="0">
          <el-col :span="12">
            <!-- 商品图片放大镜 -->
            <div class="product-image-container" @mouseleave="handleMouseLeave">
              <div
                class="image-wrapper"
                @mouseenter="handleMouseEnter"
                @mousemove="handleMouseMove"
              >
                <img :src="product.image" :alt="product.name" class="product-image" />
                <!-- 遮罩层 -->
                <div
                  v-show="showMagnifier"
                  class="mask-layer"
                  :style="{
                    left: maskX + 'px',
                    top: maskY + 'px',
                    display: showMagnifier ? 'block' : 'none'
                  }"
                ></div>
              </div>
              <!-- 放大镜 -->
              <div
                v-show="showMagnifier"
                class="magnifier"
                :style="{
                  backgroundImage: `url(${product.image})`,
                  backgroundPosition: `-${magnifierX}px -${magnifierY}px`
                }"
              ></div>
            </div>
          </el-col>
          <el-col :span="12">
            <h1>{{ product.name }}</h1>
            <el-rate v-model="product.rating" disabled show-score />
            <p class="price">¥{{ product.price }}</p>
            <p class="description">{{ product.description }}</p>
            <p class="stock">库存：{{ product.stock }} 件</p>

            <div class="actions">
              <el-input-number v-model="quantity" :min="1" :max="product.stock" size="large" />
              <el-button type="primary" size="large" @click="handleAddToCart" :icon="ShoppingCart">
                加入购物车
              </el-button>
              <el-button type="success" size="large" @click="handleBuyNow">
                立即购买
              </el-button>
              <el-button
                size="large"
                @click="handleToggleFavorite"
                class="favorite-btn"
              >
                <el-icon class="favorite-icon" :class="{ 'is-favorited': isFavorited }">
                  <StarFilled v-if="isFavorited" />
                  <Star v-else />
                </el-icon>
                {{ isFavorited ? '已收藏' : '收藏' }}
              </el-button>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 智能推荐 -->
      <el-card class="recommendations" v-if="recommendations.length > 0">
        <h2>为您推荐</h2>
        <p class="recommendation-subtitle">{{ recommendationReason }}</p>
        <el-row :gutter="20">
          <el-col :span="6" v-for="item in recommendations" :key="item.id">
            <div class="recommendation-card" @click="goToProduct(item.id)">
              <img :src="item.image" :alt="item.name" />
              <h3>{{ item.name }}</h3>
              <p class="price">¥{{ item.price }}</p>
              <div class="match-score" v-if="item.recommendationScore">
                匹配度: {{ (item.recommendationScore * 100).toFixed(0) }}%
              </div>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 商品评价 -->
      <el-card class="reviews">
        <h2>商品评价</h2>
        <el-empty description="暂无评价" />
      </el-card>
    </div>

    <el-empty v-else description="商品不存在" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'  // ref：响应式引用，onMounted：挂载时执行
import { useRoute, useRouter } from 'vue-router'  // useRoute：使用当前路由，useRouter：使用路由器
import { useProductStore } from '@/stores/product'  // useProductStore：使用商品状态管理
import { useCartStore } from '@/stores/cart'  // useCartStore：使用购物车状态管理
import { useRecommendationStore } from '@/stores/recommendation'  // useRecommendationStore：推荐状态管理
import { useUserBehaviorStore } from '@/stores/userBehavior'  // useUserBehaviorStore：用户行为追踪
import { useFavoritesStore } from '@/stores/favorites'  // useFavoritesStore：收藏夹状态管理
import { useOrderStore } from '@/stores/order'  // useOrderStore：订单状态管理
import { ElMessage } from 'element-plus'  // ElMessage：消息提示组件
import { Star, StarFilled, ShoppingCart, ArrowLeft } from '@element-plus/icons-vue'

const route = useRoute()  // route：当前路由对象（包含路径参数等）
const router = useRouter()  // router：路由器实例
const productStore = useProductStore()  // productStore：商品状态管理实例
const cartStore = useCartStore()  // cartStore：购物车状态管理实例
const recommendationStore = useRecommendationStore()  // recommendationStore：推荐状态管理实例
const behaviorStore = useUserBehaviorStore()  // behaviorStore：用户行为追踪实例
const favoritesStore = useFavoritesStore()  // favoritesStore：收藏夹状态管理实例
const orderStore = useOrderStore()  // orderStore：订单状态管理实例

const product = ref(null)  // product：商品对象
const quantity = ref(1)  // quantity：数量（购买数量）
const recommendations = ref([])  // recommendations：推荐商品列表
const recommendationReason = ref('')  // recommendationReason：推荐理由

// 放大镜相关状态
const showMagnifier = ref(false)  // 是否显示放大镜
const maskX = ref(0)  // 遮罩层X位置
const maskY = ref(0)  // 遮罩层Y位置
const magnifierX = ref(0)  // 放大镜背景位置X
const magnifierY = ref(0)  // 放大镜背景位置Y

// 放大镜配置
const MASK_SIZE = 200  // 遮罩层大小
const MAGNIFIER_SIZE = 400  // 放大镜大小
const ZOOM_LEVEL = 2  // 放大倍数

// 鼠标进入图片区域
const handleMouseEnter = () => {
  showMagnifier.value = true
}

// 鼠标离开图片区域
const handleMouseLeave = () => {
  showMagnifier.value = false
}

// 鼠标移动事件
const handleMouseMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect()

  // 计算鼠标在图片内的相对位置
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top

  // 计算遮罩层位置（以鼠标为中心）
  let maskLeft = x - MASK_SIZE / 2
  let maskTop = y - MASK_SIZE / 2

  // 边界检测，防止遮罩层超出图片
  const maxX = rect.width - MASK_SIZE
  const maxY = rect.height - MASK_SIZE

  maskLeft = Math.max(0, Math.min(maskLeft, maxX))
  maskTop = Math.max(0, Math.min(maskTop, maxY))

  // 更新遮罩层位置
  maskX.value = maskLeft
  maskY.value = maskTop

  // 计算放大镜背景位置（与遮罩层成比例）
  magnifierX.value = maskLeft * ZOOM_LEVEL
  magnifierY.value = maskTop * ZOOM_LEVEL
}

// 是否已收藏
const isFavorited = computed(() => {
  return product.value ? favoritesStore.isFavorite(product.value.id) : false
})

// TODO: 获取商品详情（get：获取，detail：详情）
onMounted(async () => {  // onMounted：组件挂载后执行（mounted：已挂载）
  const productId = route.params.id  // params：路由参数（路径中的动态部分）
  product.value = productStore.getProductById(productId)  // 通过ID获取商品

  // 记录浏览行为
  if (product.value) {
    behaviorStore.addToViewHistory(product.value)
    behaviorStore.trackClick(product.value)

    // 获取推荐商品
    await loadRecommendations()
  }
})

/**
 * 加载推荐商品
 */
const loadRecommendations = async () => {
  const recs = await recommendationStore.getProductRecommendations(product.value, 8)
  recommendations.value = recs
  if (recs.length > 0) {
    recommendationReason.value = recs[0].recommendationReason
  }
}

/**
 * 跳转到商品详情
 */
const goToProduct = (id) => {
  router.push(`/product/${id}`)
}

// TODO: 添加到购物车（handle：处理，add：添加）
const handleAddToCart = () => {
  if (quantity.value > product.value.stock) {  // stock：库存
    ElMessage.error('库存不足')  // error：错误消息
    return
  }
  cartStore.addToCart({  // addToCart：添加到购物车
    id: product.value.id,  // id：商品ID
    name: product.value.name,  // name：商品名称
    price: product.value.price,  // price：价格
    image: product.value.image,  // image：图片
    quantity: quantity.value,  // quantity：数量
    stock: product.value.stock  // stock：库存
  })
  ElMessage.success('已添加到购物车')  // success：成功消息
}

// 切换收藏状态
const handleToggleFavorite = () => {
  const added = favoritesStore.toggleFavorite(product.value.id)
  if (added) {
    ElMessage.success('已添加到收藏夹')
  } else {
    ElMessage.info('已取消收藏')
  }
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 立即购买
const handleBuyNow = () => {
  // 创建商品数组（当前商品）
  const cartItems = [{
    id: product.value.id,
    name: product.value.name,
    price: product.value.price,
    image: product.value.image,
    quantity: quantity.value,
    stock: product.value.stock
  }]

  // 创建订单
  const order = orderStore.createOrder(cartItems, null)

  // 跳转到支付页面
  router.push(`/payment/${order.id}`)
}
</script>

<style scoped>
.product-detail {
  min-height: calc(100vh - 120px);
  min-width: 1200px;
  padding: 40px 0;
  background: #f5f7fa;
}

.back-button-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}

.back-button {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: #fff;
  transition: all 0.3s;
}

.back-button:hover {
  transform: translateX(-4px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.back-icon {
  font-size: 20px;
}

.back-text {
  font-size: 16px;
  font-weight: 600;
  color: #606266;
  user-select: none;
}

.container {
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
}

/* 商品图片容器 */
.product-image-container {
  position: relative;
  display: inline-block;
}

.image-wrapper {
  position: relative;
  width: 100%;
  max-width: 500px;
  cursor: crosshair;
}

.product-image {
  width: 100%;
  max-height: 500px;
  object-fit: contain;
  border-radius: 16px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
  display: block;
}

/* 遮罩层 */
.mask-layer {
  position: absolute;
  width: 200px;
  height: 200px;
  background: rgba(102, 126, 234, 0.3);
  border: 2px solid rgba(102, 126, 234, 0.8);
  border-radius: 50%;
  pointer-events: none;
  backdrop-filter: blur(2px);
  box-shadow: 0 0 20px rgba(102, 126, 234, 0.4);
  transition: all 0.1s ease;
}

/* 放大镜 */
.magnifier {
  position: absolute;
  top: 0;
  left: 100%;
  margin-left: 10px;
  width: 400px;
  height: 400px;
  border-radius: 16px;
  background-repeat: no-repeat;
  background-size: 200% 200%; /* 2倍原图大小 */
  background-color: #fff;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
  border: 4px solid #fff;
  pointer-events: none;
  z-index: 1000;
  transition: opacity 0.2s ease;
}

:deep(.el-card) {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.el-card__body) {
  padding: 30px;
}

h1 {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 20px;
  color: #303133;
}

:deep(.el-rate) {
  margin-bottom: 20px;
}

.price {
  font-size: 42px;
  color: #ff4757;
  font-weight: 700;
  margin: 24px 0;
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price::before {
  content: '¥';
  font-size: 24px;
}

.description {
  font-size: 16px;
  color: #606266;
  line-height: 1.8;
  margin: 24px 0;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 12px;
  border-left: 4px solid #409eff;
}

.stock {
  font-size: 15px;
  color: #67c23a;
  margin: 16px 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.stock::before {
  content: '📦';
  font-size: 18px;
}

.actions {
  display: flex;
  gap: 16px;
  margin-top: 30px;
  flex-wrap: wrap;
}

.actions :deep(.el-input-number) {
  width: 140px;
}

.actions :deep(.el-button) {
  padding: 14px 32px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s;
}

.actions :deep(.el-button--primary):hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}

.actions :deep(.el-button--success):hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(103, 194, 58, 0.4);
}

.actions :deep(.favorite-btn) {
  min-width: 120px;
  transition: all 0.3s;
}

.actions :deep(.favorite-btn:hover) {
  transform: translateY(-2px);
}

.actions :deep(.favorite-btn .favorite-icon) {
  font-size: 18px;
  margin-right: 6px;
  color: #909399;
  transition: all 0.3s;
}

.actions :deep(.favorite-btn .favorite-icon.is-favorited) {
  color: #fadb14;
  font-size: 20px;
  filter: drop-shadow(0 0 2px rgba(250, 219, 20, 0.5));
}

.actions :deep(.el-button .el-icon) {
  margin-right: 6px;
}

.reviews {
  margin-top: 40px;
}

.reviews :deep(.el-card__body) {
  padding: 30px;
}

.reviews h2 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 20px;
  color: #303133;
}

/* 推荐商品样式 */
.recommendations {
  margin-top: 40px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border: none;
}

.recommendations :deep(.el-card__body) {
  padding: 30px;
}

.recommendations h2 {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.recommendation-subtitle {
  font-size: 14px;
  color: #606266;
  margin-bottom: 24px;
  font-weight: 500;
}

.recommendation-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  position: relative;
}

.recommendation-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.25);
}

.recommendation-card img {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.recommendation-card:hover img {
  transform: scale(1.05);
}

.recommendation-card h3 {
  padding: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recommendation-card .price {
  padding: 0 12px 12px;
  color: #ff4757;
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.recommendation-card .match-score {
  position: absolute;
  top: 10px;
  right: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
}
</style>
