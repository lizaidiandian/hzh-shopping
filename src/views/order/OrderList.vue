<template>
  <!-- 桌面端订单列表 -->
  <div v-if="!mobileStore.isMobile" class="order-list-page">
    <!-- 页面标题 -->
    <button class="back-btn" @click="router.back()">
      <span class="back-icon">←</span> 返回
    </button>
    <div class="page-header">
      <h1>我的订单</h1>
    </div>

    <!-- 订单状态标签页 -->
    <div class="order-tabs">
      <button v-for="tab in tabs" :key="tab.key" :class="['tab-item', { active: activeTab === tab.key }]"
        @click="handleTabChange(tab.key)">
        {{ tab.label }}
        <span v-if="tab.count !== undefined" class="count">{{ tab.count }}</span>
      </button>
    </div>

    <!-- 搜索栏 -->
    <div class="search-bar">
      <input type="text" v-model="searchKeyword" placeholder="搜索订单号、商品名称" />
      <button @click="handleSearch">搜索</button>
    </div>

    <!-- 筛选器 -->
    <div class="filter-bar">
      <select v-model="timeFilter" @change="handleFilterChange">
        <option value="">全部时间</option>
        <option value="week">最近一周</option>
        <option value="month">最近一个月</option>
        <option value="quarter">最近三个月</option>
      </select>
    </div>

    <!-- 订单列表 -->
    <div class="order-list">
      <!-- 空状态 -->
      <div v-if="orders.length === 0" class="empty-state">
        <p>暂无订单</p>
      </div>

      <!-- 订单项 -->
      <div v-for="order in orders" :key="order.id" class="order-item" @click="goToDetail(order.id)">
        <!-- 订单头部 -->
        <div class="order-header">
          <span class="order-no">订单号：{{ order.id }}</span>
          <span class="order-time">{{ order.createdAt }}</span>
          <span :class="['order-status', `status-${order.status}`]">
            {{ getStatusText(order.status) }}
          </span>

        </div>

        <!-- 订单商品列表 -->
        <div class="order-products">
          <div v-for="product in (order.items || [])" :key="product.id" class="product-item">
            <img :src="product.image" :alt="product.name" class="product-image" />
            <div class="product-info">
              <p class="product-name">{{ product.name }}</p>
              <p class="product-spec">库存: {{ product.stock }}件</p>
              <div class="product-bottom">
                <p class="product-price">¥{{ product.price }}</p>
                <p class="product-quantity">x{{ product.quantity }}</p>
              </div>
            </div>
            <div class="product-total">
              <p>¥{{ (product.price * product.quantity).toFixed(2) }}</p>
            </div>
          </div>
        </div>

        <!-- 订单金额 -->
        <div class="order-amount">
          <span>订单金额：</span>
          <span class="amount">¥{{ order.totalAmount }}</span>
        </div>

        <!-- 订单操作 -->
        <div class="order-actions">
          <!-- 待支付：去支付、取消订单 -->
          <template v-if="order.status === 'pending_payment'">
            <button class="btn-primary" @click.stop="handlePay(order.id)">
              去支付
            </button>
            <button class="btn-secondary" @click.stop="handleCancel(order.id)">
              取消订单
            </button>
          </template>

          <!-- 已发货：确认收货 -->
          <template v-if="order.status === 'shipped'">
            <button class="btn-primary" @click.stop="handleConfirmReceipt(order.id)">
              确认收货
            </button>
            <button class="btn-secondary" @click.stop="handleViewLogistics(order.id)">
              查看物流
            </button>
          </template>

          <!-- 已完成：再次购买、评价 -->
          <template v-if="order.status === 'completed'">
            <button class="btn-secondary" @click.stop="handleBuyAgain(order.id)">
              再次购买
            </button>
            <button class="btn-secondary" @click.stop="handleReview(order.id)">
              评价
            </button>
          </template>
        </div>

        <!-- 倒计时（待支付订单） -->
        <div v-if="order.status === 'pending_payment'" class="countdown">
          <span>剩余支付时间：{{ order.countdown }}</span>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <button :disabled="currentPage === 1" @click="handlePageChange(currentPage - 1)">
        上一页
      </button>
      <span>第 {{ currentPage }} / {{ totalPages }} 页</span>
      <button :disabled="currentPage === totalPages" @click="handlePageChange(currentPage + 1)">
        下一页
      </button>
    </div>
  </div>

  <!-- 移动端淘宝风格订单列表 -->
  <MobileOrderList v-else />
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useOrderStore } from '@/stores/order'
import { useMobileStore } from '@/stores/mobile'
import MobileOrderList from './MobileOrderList.vue'

const router = useRouter()
const orderStore = useOrderStore()
const mobileStore = useMobileStore()

// ========== 响应式数据 ==========
const activeTab = ref('all')
const searchKeyword = ref('')
const timeFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 标签页配置
const tabs = ref([
  { key: 'all', label: '全部订单' },
  { key: 'pending_payment', label: '待支付' },
  { key: 'pending_receipt', label: '待收货' },
  { key: 'completed', label: '已完成' }
])

// 订单列表数据
const allOrders = ref([])  // 保存原始数据
const orders = ref([])  // 显示的筛选后数据

// 初始化时加载订单数据
allOrders.value = orderStore.orders
orders.value = orderStore.orders
const totalPages = ref(1)


// ========== 方法 ==========

/**
 * 切换标签页
 */
function handleTabChange(tabKey) {
  console.log('切换标签页，状态：', tabKey)
  // TODO: 切换订单状态筛选
  activeTab.value = tabKey
  if (tabKey === 'all') {
    orders.value = allOrders.value
  } else {
    orders.value = allOrders.value.filter(order => order.status === tabKey)
  }
}

/**
 * 搜索订单
 */
function handleSearch() {
  // console.log('搜索订单，关键词：', orderStore)
  // TODO: 根据关键词搜索订单
  if (!searchKeyword.value.trim()) {
    orders.value = allOrders.value
    return
  }

  orders.value = allOrders.value.filter(order => {
    if (order.id?.toString().includes(searchKeyword.value.trim())) return true
    if (order.items?.some(item => {
      return item.name?.includes(searchKeyword.value.trim())
    })) return true
    return false
  })
}

/**
 * 根据时间筛选订单
 */
function handleFilterChange() {
  // 如果选择"全部时间"，恢复所有订单
  if (!timeFilter.value) {
    orders.value = allOrders.value
    return
  }

  // 计算时间阈值（毫秒）
  const now = Date.now()
  let timeThreshold = 0

  switch (timeFilter.value) {
    case 'week':
      timeThreshold = now - (7 * 24 * 60 * 60 * 1000)  // 7天前
      break
    case 'month':
      timeThreshold = now - (30 * 24 * 60 * 60 * 1000)  // 30天前
      break
    case 'quarter':
      timeThreshold = now - (90 * 24 * 60 * 60 * 1000)  // 90天前
      break
    default:
      orders.value = allOrders.value
      return
  }


  // 筛选订单：创建时间 >= 阈值时间
  orders.value = allOrders.value.filter(order => {
    if (!order.createdAt) return false

    // 解析订单创建时间（格式：20250115123456）
    const orderDate = parseDateString(order.createdAt)
    return orderDate >= timeThreshold
  })
}

/**
 * 解析时间字符串（格式：20250115123456）为时间戳
 */
function parseDateString(dateStr) {
  // dateStr 格式：20250115123456
  // 年：2025，月：01，日：15，时：12，分：34，秒：56
  const year = parseInt(dateStr.substring(0, 4))
  const month = parseInt(dateStr.substring(4, 6)) - 1  // 月份从0开始
  const day = parseInt(dateStr.substring(6, 8))
  const hour = parseInt(dateStr.substring(8, 10))
  const minute = parseInt(dateStr.substring(10, 12))
  const second = parseInt(dateStr.substring(12, 14))

  return new Date(year, month, day, hour, minute, second).getTime()
}

/**
 * 分页变化
 */
function handlePageChange(page) {
  // TODO: 加载对应页的订单数据
  currentPage.value = page
  orders.value = allOrders.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
}

/**
 * 跳转到订单详情
 */
function goToDetail(orderId) {
  console.log('跳转到订单详情，订单ID：', orderId)
  // TODO: 路由跳转到订单详情页
  router.push(`/order/${orderId}`)
}

/**
 * 去支付
 */
function handlePay(orderId) {
  // 跳转到支付页面
  router.push(`/payment/${orderId}`)
}

/**
 * 取消订单
 */
function handleCancel(orderId) {
  // TODO: 调用取消订单方法
  orders.value = orders.value.filter(order => order.id !== orderId)
  allOrders.value = allOrders.value.filter(order => order.id !== orderId)
}

/**
 * 确认收货
 */
function handleConfirmReceipt(orderId) {
  // TODO: 调用确认收货方法
  const order = orders.value.find(order => order.id === orderId)

}

/**
 * 查看物流
 */
function handleViewLogistics(orderId) {
  // TODO: 打开物流信息弹窗
}

/**
 * 再次购买
 */
function handleBuyAgain(orderId) {
  // TODO: 将订单商品加入购物车
}

/**
 * 评价订单
 */
function handleReview(orderId) {
  // TODO: 跳转到评价页面
}

/**
 * 获取状态文本
 */
function getStatusText(status) {
  // TODO: 返回状态的中文显示
}

// ========== 生命周期 ==========
onMounted(() => {
  // TODO: 初始化加载订单列表
})
</script>

<style scoped>
.order-list-page {
  min-height: calc(100vh - 120px);
  padding: 40px 60px;
}

.container {
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
}

/* 页面标题 */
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
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin: 0;
}

/* 标签页 */
.order-tabs {
  display: flex;
  gap: 40px;
  padding: 0 0 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid #e4e7ed;
}

.tab-item {
  position: relative;
  padding: 12px 16px;
  font-size: 16px;
  color: #606266;
  background: none;
  border: none;
  cursor: pointer;
  transition: all 0.3s;
}

.tab-item:hover {
  color: #409eff;
}

.tab-item.active {
  color: #409eff;
  font-weight: 600;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background: #409eff;
}

.tab-item .count {
  margin-left: 8px;
  padding: 2px 8px;
  font-size: 12px;
  color: #fff;
  background: #f56c6c;
  border-radius: 10px;
}

/* 搜索栏和筛选器 */
.search-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.search-bar input {
  flex: 1;
  max-width: 500px;
  padding: 12px 20px;
  font-size: 15px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.3s;
}

.search-bar input:focus {
  border-color: #409eff;
}

.search-bar button {
  padding: 10px 20px;
  color: #fff;
  background: #409eff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;
}

.search-bar button:hover {
  background: #66b1ff;
}

.filter-bar {
  margin-bottom: 20px;
}

.filter-bar select {
  padding: 8px 15px;
  font-size: 14px;
  color: #606266;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  outline: none;
}

/* 订单列表 */
.order-list {}

.empty-state {
  padding: 80px 0;
  text-align: center;
  color: #909399;
  font-size: 14px;
}

/* 订单卡片 */
.order-item {
  margin-bottom: 20px;
  padding: 20px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.order-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

/* 订单头部 */
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 15px;
}

.order-no {
  font-size: 14px;
  color: #606266;
}

.order-time {
  font-size: 14px;
  color: #909399;
}

.order-status {
  padding: 4px 12px;
  font-size: 14px;
  border-radius: 4px;
}

.order-status.status-pending_payment {
  color: #e6a23c;
  background: #fdf6ec;
}

.order-status.status-paid,
.order-status.status-pending_shipment {
  color: #409eff;
  background: #ecf5ff;
}

.order-status.status-shipped {
  color: #67c23a;
  background: #f0f9ff;
}

.order-status.status-completed {
  color: #909399;
  background: #f4f4f5;
}

.order-status.status-cancelled {
  color: #f56c6c;
  background: #fef0f0;
}

/* 订单商品列表 */
.order-products {
  margin-bottom: 15px;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 16px;
  gap: 16px;
  background: #fafbfc;
  border-radius: 8px;
  transition: all 0.3s;
  margin-bottom: 12px;
}

.product-item:hover {
  background: #f0f2f5;
  transform: translateX(4px);
}

.product-image {
  width: 90px;
  height: 90px;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-name {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-spec {
  font-size: 13px;
  color: #67c23a;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.product-spec::before {
  content: '📦';
  font-size: 14px;
}

.product-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.product-price {
  font-size: 18px;
  color: #f56c6c;
  font-weight: 700;
  margin: 0;
}

.product-quantity {
  font-size: 13px;
  color: #909399;
  margin: 0;
  background: #e8eaf0;
  padding: 2px 8px;
  border-radius: 4px;
}

.product-total {
  min-width: 100px;
  text-align: right;
}

.product-total p {
  font-size: 18px;
  color: #f56c6c;
  font-weight: 700;
  margin: 0;
}

/* 订单金额 */
.order-amount {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 10px 0;
  font-size: 14px;
  color: #606266;
}

.order-amount .amount {
  margin-left: 10px;
  font-size: 20px;
  color: #f56c6c;
  font-weight: 600;
}

/* 订单操作 */
.order-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.btn-primary {
  padding: 8px 20px;
  color: #fff;
  background: #409eff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;
}

.btn-primary:hover {
  background: #66b1ff;
}

.btn-secondary {
  padding: 8px 20px;
  color: #606266;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-secondary:hover {
  color: #409eff;
  border-color: #c6e2ff;
  background: #ecf5ff;
}

/* 倒计时 */
.countdown {
  display: flex;
  justify-content: flex-end;
  padding: 10px 0 0;
  font-size: 12px;
  color: #e6a23c;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 30px;
  padding: 20px 0;
}

.pagination button {
  padding: 8px 16px;
  color: #606266;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.pagination button:hover:not(:disabled) {
  color: #409eff;
  border-color: #c6e2ff;
  background: #ecf5ff;
}

.pagination button:disabled {
  color: #c0c4cc;
  cursor: not-allowed;
  background: #fff;
}

.pagination span {
  font-size: 14px;
  color: #606266;
}
</style>
