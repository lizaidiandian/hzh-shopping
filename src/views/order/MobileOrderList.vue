<template>
  <div class="taobao-order-list">
    <!-- 顶部标签栏 -->
    <div class="order-tabs">
      <div
        v-for="tab in tabs"
        :key="tab.key"
        :class="['tab-item', { active: activeTab === tab.key }]"
        @click="handleTabChange(tab.key)"
      >
        {{ tab.label }}
      </div>
    </div>

    <!-- 订单列表 -->
    <div class="order-content">
      <!-- 空状态 -->
      <div v-if="orders.length === 0" class="empty-state">
        <div class="empty-icon">📦</div>
        <p>暂无订单</p>
      </div>

      <!-- 订单卡片 -->
      <div
        v-for="order in orders"
        :key="order.id"
        class="order-card"
        @click="goToDetail(order.id)"
      >
        <!-- 订单头部 -->
        <div class="order-header">
          <span class="order-no">订单号：{{ order.id }}</span>
          <span :class="['order-status', `status-${order.status}`]">
            {{ getStatusText(order.status) }}
          </span>
        </div>

        <!-- 商品列表 -->
        <div class="order-products">
          <div
            v-for="product in (order.items || [])"
            :key="product.id"
            class="product-item"
          >
            <img :src="product.image" :alt="product.name" class="product-image" />
            <div class="product-info">
              <p class="product-name">{{ product.name }}</p>
              <div class="product-footer">
                <span class="product-price">¥{{ product.price }}</span>
                <span class="product-quantity">x{{ product.quantity }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 订单金额 -->
        <div class="order-amount">
          <span class="amount-label">合计：</span>
          <span class="amount-value">¥{{ order.totalAmount }}</span>
        </div>

        <!-- 订单操作 -->
        <div class="order-actions" @click.stop>
          <!-- 待支付：去支付、取消订单 -->
          <template v-if="order.status === 'pending_payment'">
            <button class="action-btn secondary" @click="handleCancel(order.id)">
              取消订单
            </button>
            <button class="action-btn primary" @click="handlePay(order.id)">
              去支付
            </button>
          </template>

          <!-- 已发货：确认收货 -->
          <template v-if="order.status === 'shipped'">
            <button class="action-btn secondary" @click="handleViewLogistics(order.id)">
              查看物流
            </button>
            <button class="action-btn primary" @click="handleConfirmReceipt(order.id)">
              确认收货
            </button>
          </template>

          <!-- 已完成：再次购买 -->
          <template v-if="order.status === 'completed'">
            <button class="action-btn secondary" @click="handleBuyAgain(order.id)">
              再次购买
            </button>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useOrderStore } from '@/stores/order'

const router = useRouter()
const route = useRoute()
const orderStore = useOrderStore()

const activeTab = ref('all')
const allOrders = ref([])
const orders = ref([])

const tabs = ref([
  { key: 'all', label: '全部' },
  { key: 'pending_payment', label: '待付款' },
  { key: 'shipped', label: '待收货' },
  { key: 'completed', label: '已完成' }
])

onMounted(() => {
  // 从 URL 读取状态筛选
  if (route.query.status) {
    activeTab.value = route.query.status
  }

  allOrders.value = orderStore.orders
  handleTabChange(activeTab.value)
})

const handleTabChange = (tabKey) => {
  activeTab.value = tabKey
  if (tabKey === 'all') {
    orders.value = allOrders.value
  } else {
    orders.value = allOrders.value.filter(order => order.status === tabKey)
  }
}

const getStatusText = (status) => {
  const statusMap = {
    'pending_payment': '待付款',
    'paid': '已付款',
    'shipped': '待收货',
    'completed': '已完成',
    'cancelled': '已取消'
  }
  return statusMap[status] || '未知状态'
}

const goToDetail = (orderId) => {
  router.push(`/order/${orderId}`)
}

const handlePay = (orderId) => {
  router.push(`/payment/${orderId}`)
}

const handleCancel = (orderId) => {
  orders.value = orders.value.filter(order => order.id !== orderId)
  allOrders.value = allOrders.value.filter(order => order.id !== orderId)
}

const handleConfirmReceipt = (orderId) => {
  // 更新订单状态
  const order = orders.value.find(order => order.id === orderId)
  if (order) {
    order.status = 'completed'
  }
}

const handleViewLogistics = (orderId) => {
  // 显示物流信息
}

const handleBuyAgain = (orderId) => {
  // 将订单商品加入购物车
  const order = allOrders.value.find(order => order.id === orderId)
  if (order && order.items) {
    const { useCartStore } = require('@/stores/cart')
    const cartStore = useCartStore()
    order.items.forEach(item => {
      cartStore.addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
        stock: item.stock
      })
    })
    router.push('/cart')
  }
}
</script>

<style scoped>
.taobao-order-list {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 60px;
}

/* 顶部标签栏 */
.order-tabs {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  background: #fff;
  border-bottom: 1px solid #eee;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 14px 0;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  position: relative;
}

.tab-item.active {
  color: #ff5000;
  font-weight: 600;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 2px;
  background: #ff5000;
}

/* 订单内容 */
.order-content {
  padding: 8px 12px;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 100px);
  color: #999;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 16px;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
}

/* 订单卡片 */
.order-card {
  background: #fff;
  border-radius: 12px;
  margin-bottom: 12px;
  overflow: hidden;
}

/* 订单头部 */
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f5f5f5;
}

.order-no {
  font-size: 12px;
  color: #666;
}

.order-status {
  font-size: 12px;
  font-weight: 600;
}

.order-status.status-pending_payment {
  color: #ff5000;
}

.order-status.status-shipped {
  color: #52c41a;
}

.order-status.status-completed {
  color: #999;
}

.order-status.status-cancelled {
  color: #999;
}

/* 商品列表 */
.order-products {
  padding: 12px 16px;
}

.product-item {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.product-item:last-child {
  margin-bottom: 0;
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
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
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

/* 订单金额 */
.order-amount {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  padding: 8px 16px;
  border-top: 1px solid #f5f5f5;
  gap: 4px;
}

.amount-label {
  font-size: 12px;
  color: #666;
}

.amount-value {
  font-size: 16px;
  font-weight: 700;
  color: #ff5000;
}

.amount-value::before {
  content: '¥';
  font-size: 12px;
}

/* 订单操作 */
.order-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid #f5f5f5;
}

.action-btn {
  padding: 6px 16px;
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
</style>
