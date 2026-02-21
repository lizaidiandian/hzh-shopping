<template>
  <div class="taobao-order-detail" v-if="order.id">
    <!-- 返回按钮 -->
    <button class="back-btn" @click="router.back()">
      <span class="back-icon">←</span> 返回
    </button>

    <!-- 顶部状态栏 -->
    <div class="status-header" :class="`status-${order.status}`">
      <div class="status-info">
        <span class="status-icon">{{ getStatusIcon(order.status) }}</span>
        <div class="status-text">
          <h2>{{ getStatusTitle(order.status) }}</h2>
          <p>{{ getStatusDesc(order.status) }}</p>
        </div>
      </div>
      <!-- 倒计时 -->
      <div v-if="order.status === 'pending_payment'" class="countdown">
        <span class="countdown-label">剩余</span>
        <span class="countdown-time">{{ formatTime(remainingTime) }}</span>
      </div>
    </div>

    <!-- 物流信息 -->
    <div v-if="order.status === 'shipped'" class="logistics-card" @click="handleViewLogistics">
      <div class="logistics-icon">🚚</div>
      <div class="logistics-info">
        <p class="logistics-status">快递正在运输中</p>
        <p class="logistics-desc">预计明日送达</p>
      </div>
      <span class="logistics-arrow">›</span>
    </div>

    <!-- 收货地址 -->
    <div class="address-card">
      <div class="address-icon">📍</div>
      <div class="address-info" v-if="order.address">
        <p class="address-name">
          <span>{{ order.address.name }}</span>
          <span>{{ order.address.phone }}</span>
        </p>
        <p class="address-detail">{{ order.address.province }} {{ order.address.city }} {{ order.address.detail }}</p>
      </div>
      <p class="address-detail" v-else>暂无收货地址</p>
    </div>

    <!-- 商品列表 -->
    <div class="products-card">
      <div class="product-header">
        <span class="shop-name">淘宝店铺</span>
        <span class="shop-arrow">›</span>
      </div>
      <div
        v-for="item in order.items"
        :key="item.id"
        class="product-item"
        @click="goToProduct(item.id)"
      >
        <img :src="item.image" :alt="item.name" class="product-image" />
        <div class="product-info">
          <p class="product-name">{{ item.name }}</p>
          <p class="product-spec">默认规格</p>
          <div class="product-footer">
            <span class="product-price">¥{{ item.price }}</span>
            <span class="product-quantity">x{{ item.quantity }}</span>
          </div>
        </div>
      </div>
      <!-- 金额信息 -->
      <div class="amount-summary">
        <div class="amount-row">
          <span class="amount-label">商品总额</span>
          <span class="amount-value">¥{{ order.totalAmount }}</span>
        </div>
        <div class="amount-row">
          <span class="amount-label">运费</span>
          <span class="amount-value">¥0.00</span>
        </div>
        <div class="amount-row total">
          <span class="amount-label">实付款</span>
          <span class="amount-value total-price">¥{{ order.totalAmount }}</span>
        </div>
      </div>
    </div>

    <!-- 订单信息 -->
    <div class="order-info-card">
      <div class="info-header">订单信息</div>
      <div class="info-list">
        <div class="info-item">
          <span class="info-label">订单编号</span>
          <span class="info-value">{{ order.id }}</span>
          <button class="copy-btn" @click="copyOrderNo">复制</button>
        </div>
        <div class="info-item">
          <span class="info-label">下单时间</span>
          <span class="info-value">{{ order.createdAt }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">支付方式</span>
          <span class="info-value">{{ order.paymentMethod || '在线支付' }}</span>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="bottom-bar">
      <template v-if="order.status === 'pending_payment'">
        <button class="action-btn secondary" @click="handleCancel">
          取消订单
        </button>
        <button class="action-btn primary" @click="handlePay(order.id)">
          立即支付
        </button>
      </template>

      <template v-if="order.status === 'shipped'">
        <button class="action-btn secondary" @click="handleViewLogistics">
          查看物流
        </button>
        <button class="action-btn primary" @click="handleConfirmReceipt">
          确认收货
        </button>
      </template>

      <template v-if="order.status === 'completed'">
        <button class="action-btn secondary" @click="handleBuyAgain">
          再次购买
        </button>
        <button class="action-btn secondary" @click="handleReview">
          评价
        </button>
      </template>
    </div>
  </div>

  <div v-else class="empty-state">
    <p>订单不存在</p>
    <button class="go-back-btn" @click="router.push('/order')">返回订单列表</button>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrderStore } from '@/stores/order'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()

const order = ref({})
const remainingTime = ref(0)
let countdownTimer = null

onMounted(() => {
  loadOrderDetail()
  if (order.value.status === 'pending_payment') {
    updateCountdown()
    countdownTimer = setInterval(updateCountdown, 1000)
  }
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})

const loadOrderDetail = () => {
  const foundOrder = orderStore.fetchOrderDetail(route.params.id)
  if (foundOrder) {
    order.value = foundOrder
  }
}

const updateCountdown = () => {
  remainingTime.value = orderStore.getRemainingTime(route.params.id)
  if (remainingTime.value <= 0 && order.value.status === 'pending_payment') {
    order.value.status = 'cancelled'
    ElMessage.warning('订单已超时取消')
    clearInterval(countdownTimer)
  }
}

const formatTime = (seconds) => {
  if (seconds <= 0) return '00:00:00'
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

const getStatusIcon = (status) => {
  const icons = {
    'pending_payment': '💳',
    'paid': '✓',
    'shipped': '🚚',
    'completed': '★'
  }
  return icons[status] || '📋'
}

const getStatusTitle = (status) => {
  const titles = {
    'pending_payment': '等待支付',
    'paid': '支付成功',
    'shipped': '商品已发货',
    'completed': '订单完成'
  }
  return titles[status] || '未知状态'
}

const getStatusDesc = (status) => {
  const descs = {
    'pending_payment': '请尽快完成支付',
    'paid': '商家正在准备发货',
    'shipped': '商品正在配送中',
    'completed': '订单已完成'
  }
  return descs[status] || ''
}

const copyOrderNo = () => {
  navigator.clipboard.writeText(order.value.id || '')
  ElMessage.success('订单号已复制')
}

const goToProduct = (id) => {
  router.push(`/product/${id}`)
}

const handlePay = (orderId) => {
  router.push(`/payment/${orderId}`)
}

const handleCancel = () => {
  ElMessage.success('订单已取消')
  order.value.status = 'cancelled'
  // 返回首页
  setTimeout(() => {
    router.push('/')
  }, 500)
}

const handleViewLogistics = () => {
  ElMessage.info('物流功能开发中')
}

const handleConfirmReceipt = () => {
  ElMessage.success('已确认收货')
  order.value.status = 'completed'
}

const handleBuyAgain = () => {
  const { useCartStore } = require('@/stores/cart')
  const cartStore = useCartStore()
  order.value.items.forEach(item => {
    cartStore.addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: item.quantity,
      stock: item.stock
    })
  })
  ElMessage.success('已加入购物车')
  router.push('/cart')
}

const handleReview = () => {
  ElMessage.info('评价功能开发中')
}
</script>

<style scoped>
.taobao-order-detail {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 60px;
}

/* 返回按钮 */
.back-btn {
  display: inline-flex;
  align-items: center;
  margin-bottom: 0;
  padding: 12px 16px;
  color: #409eff;
  cursor: pointer;
  transition: color 0.3s;
  background: #fff;
}

.back-btn:hover {
  color: #66b1ff;
}

.back-btn span {
  font-size: 14px;
  font-weight: 500;
}

.back-icon {
  font-size: 16px;
  margin-right: 4px;
}

/* 状态头部 */
.status-header {
  padding: 20px 16px;
  color: #fff;
}

.status-header.status-pending_payment {
  background: linear-gradient(135deg, #ff5000 0%, #ff6b00 100%);
}

.status-header.status-shipped {
  background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
}

.status-header.status-completed {
  background: linear-gradient(135deg, #999 0%, #b3b3b3 100%);
}

.status-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.status-icon {
  font-size: 36px;
}

.status-text h2 {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 600;
}

.status-text p {
  margin: 0;
  font-size: 13px;
  opacity: 0.9;
}

.countdown {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  font-size: 13px;
}

.countdown-time {
  font-weight: 600;
}

/* 物流卡片 */
.logistics-card {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 8px 12px;
  padding: 12px 16px;
  background: #fff;
  border-radius: 12px;
  cursor: pointer;
}

.logistics-icon {
  font-size: 24px;
}

.logistics-info {
  flex: 1;
}

.logistics-status {
  font-size: 14px;
  color: #333;
  font-weight: 600;
  margin: 0 0 4px;
}

.logistics-desc {
  font-size: 12px;
  color: #999;
  margin: 0;
}

.logistics-arrow {
  font-size: 18px;
  color: #ccc;
}

/* 收货地址 */
.address-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin: 8px 12px;
  padding: 12px 16px;
  background: #fff;
  border-radius: 12px;
}

.address-icon {
  font-size: 20px;
  margin-top: 2px;
}

.address-info {
  flex: 1;
}

.address-name {
  font-size: 14px;
  color: #333;
  font-weight: 600;
  margin: 0 0 6px;
}

.address-name span:last-child {
  margin-left: 12px;
  font-weight: 400;
}

.address-detail {
  font-size: 13px;
  color: #666;
  margin: 0;
  line-height: 1.5;
}

/* 商品列表 */
.products-card {
  margin: 8px 12px;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f5f5f5;
}

.shop-name {
  font-size: 14px;
  color: #333;
  font-weight: 600;
}

.shop-arrow {
  font-size: 16px;
  color: #ccc;
}

.product-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-name {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  margin: 0 0 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-spec {
  font-size: 12px;
  color: #999;
  margin: 0 0 8px;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 14px;
  font-weight: 700;
  color: #ff5000;
}

.product-price::before {
  content: '¥';
  font-size: 11px;
}

.product-quantity {
  font-size: 12px;
  color: #999;
}

/* 金额汇总 */
.amount-summary {
  padding: 12px 16px;
  border-top: 1px solid #f5f5f5;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.amount-row:last-child {
  margin-bottom: 0;
}

.amount-label {
  font-size: 13px;
  color: #666;
}

.amount-value {
  font-size: 13px;
  color: #333;
}

.amount-row.total {
  padding-top: 8px;
  border-top: 1px dashed #eee;
}

.amount-row.total .amount-label {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.total-price {
  font-size: 16px;
  font-weight: 700;
  color: #ff5000;
}

.total-price::before {
  content: '¥';
  font-size: 13px;
}

/* 订单信息 */
.order-info-card {
  margin: 8px 12px;
  padding: 12px 16px;
  background: #fff;
  border-radius: 12px;
}

.info-header {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  font-size: 13px;
}

.info-label {
  color: #999;
  min-width: 70px;
}

.info-value {
  flex: 1;
  color: #666;
}

.copy-btn {
  padding: 2px 8px;
  font-size: 11px;
  color: #ff5000;
  background: #fff5f0;
  border: none;
  border-radius: 10px;
  cursor: pointer;
}

/* 底部操作栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 10px 16px;
  background: #fff;
  border-top: 1px solid #eee;
  z-index: 100;
  padding-bottom: calc(10px + env(safe-area-inset-bottom));
}

.action-btn {
  padding: 8px 16px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.action-btn.primary {
  background: linear-gradient(135deg, #ff5000 0%, #ff6b00 100%);
  color: #fff;
  border: none;
}

.action-btn.primary:active {
  opacity: 0.8;
}

.action-btn.secondary {
  background: #fff;
  color: #666;
  border: 1px solid #ddd;
}

.action-btn.secondary:active {
  background: #f5f5f5;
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
