<template>
  <div class="taobao-product-detail" v-if="product">
    <!-- 顶部返回按钮 -->
    <div class="top-bar">
      <button class="back-btn" @click="goBack">
        <span class="back-icon">‹</span>
      </button>
      <div class="top-actions">
        <button class="action-btn" @click="handleToggleFavorite">
          <span :class="{ 'is-favorited': isFavorited }">
            {{ isFavorited ? '★' : '☆' }}
          </span>
        </button>
        <button class="action-btn" @click="router.push('/cart')">
          <span class="cart-icon">🛒</span>
          <span v-if="cartCount > 0" class="cart-badge">{{ cartCount }}</span>
        </button>
      </div>
    </div>

    <!-- 商品图片轮播 -->
    <div class="product-gallery">
      <img :src="product.image" :alt="product.name" />
      <div class="gallery-indicator">
        <span class="current">1</span>/<span class="total">1</span>
      </div>
    </div>

    <!-- 商品信息 -->
    <div class="product-info">
      <div class="price-row">
        <span class="price">¥{{ product.price }}</span>
        <span class="sales">已售{{ getRandomSales() }}件</span>
      </div>
      <h1 class="product-title">{{ product.name }}</h1>
      <p class="product-desc">{{ product.description }}</p>
      <div class="product-tags">
        <span class="tag">正品保证</span>
        <span class="tag">急速发货</span>
        <span class="tag">七天退换</span>
      </div>
    </div>

    <!-- 规格选择 -->
    <div class="spec-section">
      <div class="spec-header">
        <span class="spec-label">规格</span>
        <span class="spec-value">默认规格</span>
        <span class="spec-arrow">›</span>
      </div>
    </div>

    <!-- 配送信息 -->
    <div class="delivery-section">
      <div class="delivery-item">
        <span class="delivery-label">配送</span>
        <span class="delivery-value">快递 免邮</span>
      </div>
      <div class="delivery-item">
        <span class="delivery-label">库存</span>
        <span class="delivery-value stock">{{ product.stock }}件</span>
      </div>
    </div>

    <!-- 评价 -->
    <div class="reviews-section" @click="scrollToReviews">
      <div class="reviews-header">
        <span class="reviews-title">评价({{ getRandomReviews() }})</span>
        <span class="reviews-more">查看全部 ›</span>
      </div>
      <div class="reviews-preview">
        <div class="review-tag">质量好(158)</div>
        <div class="review-tag">物流快(86)</div>
        <div class="review-tag">包装精美(62)</div>
      </div>
    </div>

    <!-- 商品详情 -->
    <div class="detail-section">
      <div class="detail-header">商品详情</div>
      <div class="detail-content">
        <img :src="product.image" :alt="product.name" />
        <p class="detail-text">{{ product.description }}</p>
      </div>
    </div>

    <!-- 推荐商品 -->
    <div class="recommendations" v-if="recommendations.length > 0">
      <div class="rec-header">看了又看</div>
      <div class="rec-grid">
        <div
          v-for="item in recommendations"
          :key="item.id"
          class="rec-item"
          @click="goToProduct(item.id)"
        >
          <img :src="item.image" :alt="item.name" />
          <p class="rec-name">{{ item.name }}</p>
          <span class="rec-price">¥{{ item.price }}</span>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="bottom-bar">
      <div class="bar-left">
        <div class="bar-item" @click="router.push('/products')">
          <span class="bar-icon">🏠</span>
          <span class="bar-label">首页</span>
        </div>
        <div class="bar-item" @click="router.push('/cart')">
          <span class="bar-icon">🛒</span>
          <span class="bar-label">购物车</span>
          <span v-if="cartCount > 0" class="bar-badge">{{ cartCount }}</span>
        </div>
      </div>
      <div class="bar-right">
        <button class="add-cart-btn" @click="handleAddToCart">加入购物车</button>
        <button class="buy-now-btn" @click="handleBuyNow">立即购买</button>
      </div>
    </div>

    <!-- 数量选择弹窗 -->
    <div v-if="showQuantityModal" class="quantity-modal" @click.self="showQuantityModal = false">
      <div class="modal-content">
        <div class="modal-product">
          <img :src="product.image" :alt="product.name" />
          <div class="modal-product-info">
            <span class="modal-price">¥{{ product.price }}</span>
            <span class="modal-stock">库存: {{ product.stock }}件</span>
          </div>
        </div>
        <div class="quantity-selector">
          <span class="quantity-label">购买数量</span>
          <div class="quantity-control">
            <button class="quantity-btn" @click="decreaseQuantity">-</button>
            <span class="quantity-num">{{ quantity }}</span>
            <button class="quantity-btn" @click="increaseQuantity">+</button>
          </div>
        </div>
        <button class="confirm-btn" @click="confirmAction">
          {{ actionType === 'cart' ? '加入购物车' : '立即购买' }}
        </button>
      </div>
    </div>
  </div>

  <div v-else class="empty-state">
    <p>商品不存在</p>
    <button class="go-back-btn" @click="router.push('/products')">返回首页</button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductStore } from '@/stores/product'
import { useCartStore } from '@/stores/cart'
import { useRecommendationStore } from '@/stores/recommendation'
import { useUserBehaviorStore } from '@/stores/userBehavior'
import { useFavoritesStore } from '@/stores/favorites'
import { useOrderStore } from '@/stores/order'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const productStore = useProductStore()
const cartStore = useCartStore()
const recommendationStore = useRecommendationStore()
const behaviorStore = useUserBehaviorStore()
const favoritesStore = useFavoritesStore()
const orderStore = useOrderStore()

const product = ref(null)
const quantity = ref(1)
const recommendations = ref([])
const showQuantityModal = ref(false)
const actionType = ref('cart')

const cartCount = computed(() => cartStore.cartItems.length)

const isFavorited = computed(() => {
  return product.value ? favoritesStore.isFavorite(product.value.id) : false
})

onMounted(async () => {
  const productId = route.params.id
  product.value = productStore.getProductById(productId)

  if (product.value) {
    behaviorStore.addToViewHistory(product.value)
    behaviorStore.trackClick(product.value)
    await loadRecommendations()
  }
})

const loadRecommendations = async () => {
  const recs = await recommendationStore.getProductRecommendations(product.value, 6)
  recommendations.value = recs
}

const goToProduct = (id) => {
  router.push(`/product/${id}`)
}

const handleAddToCart = () => {
  actionType.value = 'cart'
  showQuantityModal.value = true
}

const handleBuyNow = () => {
  actionType.value = 'buy'
  showQuantityModal.value = true
}

const increaseQuantity = () => {
  if (quantity.value < product.value.stock) {
    quantity.value++
  }
}

const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

const confirmAction = () => {
  if (quantity.value > product.value.stock) {
    ElMessage.error('库存不足')
    return
  }

  if (actionType.value === 'cart') {
    cartStore.addToCart({
      id: product.value.id,
      name: product.value.name,
      price: product.value.price,
      image: product.value.image,
      quantity: quantity.value,
      stock: product.value.stock
    })
    ElMessage.success('已添加到购物车')
  } else {
    const cartItems = [{
      id: product.value.id,
      name: product.value.name,
      price: product.value.price,
      image: product.value.image,
      quantity: quantity.value,
      stock: product.value.stock
    }]
    const order = orderStore.createOrder(cartItems, null)
    router.push(`/payment/${order.id}`)
  }

  showQuantityModal.value = false
}

const handleToggleFavorite = () => {
  const added = favoritesStore.toggleFavorite(product.value.id)
  if (added) {
    ElMessage.success('已添加到收藏夹')
  } else {
    ElMessage.info('已取消收藏')
  }
}

const goBack = () => {
  router.back()
}

const scrollToReviews = () => {
  // 滚动到评价区域
}

const getRandomSales = () => {
  return Math.floor(Math.random() * 5000) + 500
}

const getRandomReviews = () => {
  return Math.floor(Math.random() * 500) + 50
}
</script>

<style scoped>
.taobao-product-detail {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 60px;
}

/* 顶部栏 */
.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.3);
  z-index: 100;
}

.back-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  color: #fff;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.top-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  position: relative;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  color: #fff;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.action-btn .is-favorited {
  color: #ffeb3b;
}

.cart-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 14px;
  height: 14px;
  background: #ff4757;
  color: #fff;
  font-size: 10px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

/* 商品图片 */
.product-gallery {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  background: #fff;
}

.product-gallery img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.gallery-indicator {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
}

/* 商品信息 */
.product-info {
  background: #fff;
  padding: 12px 16px;
  margin-bottom: 8px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.price {
  font-size: 22px;
  font-weight: 700;
  color: #ff5000;
}

.price::before {
  content: '¥';
  font-size: 14px;
}

.sales {
  font-size: 12px;
  color: #999;
}

.product-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  margin: 0 0 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-desc {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  margin: 0 0 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-tags {
  display: flex;
  gap: 8px;
}

.tag {
  padding: 4px 8px;
  background: #fff5f0;
  color: #ff5000;
  font-size: 11px;
  border-radius: 4px;
}

/* 规格选择 */
.spec-section {
  background: #fff;
  padding: 12px 16px;
  margin-bottom: 8px;
}

.spec-header {
  display: flex;
  align-items: center;
}

.spec-label {
  font-size: 14px;
  color: #999;
  margin-right: 16px;
}

.spec-value {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.spec-arrow {
  font-size: 18px;
  color: #ccc;
}

/* 配送信息 */
.delivery-section {
  background: #fff;
  padding: 12px 16px;
  margin-bottom: 8px;
}

.delivery-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.delivery-item:last-child {
  margin-bottom: 0;
}

.delivery-label {
  font-size: 14px;
  color: #999;
  margin-right: 16px;
}

.delivery-value {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.delivery-value.stock {
  color: #ff5000;
}

/* 评价 */
.reviews-section {
  background: #fff;
  padding: 12px 16px;
  margin-bottom: 8px;
}

.reviews-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.reviews-title {
  font-size: 14px;
  color: #333;
  font-weight: 600;
}

.reviews-more {
  font-size: 12px;
  color: #999;
}

.reviews-preview {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.review-tag {
  padding: 4px 10px;
  background: #f5f5f5;
  color: #666;
  font-size: 12px;
  border-radius: 12px;
}

/* 商品详情 */
.detail-section {
  background: #fff;
  padding: 12px 16px;
  margin-bottom: 8px;
}

.detail-header {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.detail-content {
  img {
    width: 100%;
    border-radius: 8px;
    margin-bottom: 12px;
  }
}

.detail-text {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  margin: 0;
}

/* 推荐商品 */
.recommendations {
  background: #fff;
  padding: 12px 0;
  margin-bottom: 8px;
}

.rec-header {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  padding: 0 16px 12px;
}

.rec-grid {
  display: flex;
  overflow-x: auto;
  gap: 8px;
  padding: 0 16px;
  scrollbar-width: none;
}

.rec-grid::-webkit-scrollbar {
  display: none;
}

.rec-item {
  flex-shrink: 0;
  width: 100px;
}

.rec-item img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 6px;
  margin-bottom: 6px;
}

.rec-name {
  font-size: 12px;
  color: #333;
  margin: 0 0 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rec-price {
  font-size: 14px;
  font-weight: 700;
  color: #ff5000;
}

.rec-price::before {
  content: '¥';
  font-size: 11px;
}

/* 底部操作栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  background: #fff;
  border-top: 1px solid #eee;
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);
}

.bar-left {
  display: flex;
  flex: 1;
}

.bar-item {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 0;
  cursor: pointer;
}

.bar-icon {
  font-size: 20px;
  margin-bottom: 2px;
}

.bar-label {
  font-size: 10px;
  color: #666;
}

.bar-badge {
  position: absolute;
  top: 4px;
  right: 20%;
  min-width: 14px;
  height: 14px;
  background: #ff4757;
  color: #fff;
  font-size: 10px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

.bar-right {
  display: flex;
  flex: 2;
}

.add-cart-btn,
.buy-now-btn {
  flex: 1;
  padding: 12px 0;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.add-cart-btn {
  background: linear-gradient(135deg, #ffb300 0%, #ffc107 100%);
  color: #fff;
  border-radius: 20px 0 0 20px;
}

.buy-now-btn {
  background: linear-gradient(135deg, #ff5000 0%, #ff6b00 100%);
  color: #fff;
  border-radius: 0 20px 20px 0;
}

/* 数量选择弹窗 */
.quantity-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  background: #fff;
  border-radius: 16px 16px 0 0;
  padding: 16px;
}

.modal-product {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.modal-product img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.modal-product-info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.modal-price {
  font-size: 18px;
  font-weight: 700;
  color: #ff5000;
}

.modal-price::before {
  content: '¥';
  font-size: 14px;
}

.modal-stock {
  font-size: 12px;
  color: #999;
}

.quantity-selector {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.quantity-label {
  font-size: 14px;
  color: #333;
}

.quantity-control {
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.quantity-btn {
  width: 32px;
  height: 28px;
  border: none;
  background: #f5f5f5;
  font-size: 16px;
  cursor: pointer;
}

.quantity-btn:active {
  background: #e0e0e0;
}

.quantity-num {
  width: 50px;
  text-align: center;
  font-size: 14px;
  color: #333;
  border-left: 1px solid #ddd;
  border-right: 1px solid #ddd;
  background: #fff;
}

.confirm-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #ff5000 0%, #ff6b00 100%);
  color: #fff;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

/* 空状态 */
.empty-state {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
}

.empty-state p {
  font-size: 14px;
  color: #999;
  margin: 0 0 20px;
}

.go-back-btn {
  padding: 10px 24px;
  background: #ff5000;
  color: #fff;
  border: none;
  border-radius: 18px;
  font-size: 14px;
  cursor: pointer;
}
</style>
