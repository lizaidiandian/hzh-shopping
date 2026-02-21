<template>
  <!-- 桌面端订单详情 -->
  <div v-if="!mobileStore.isMobile" class="order-detail-page">
    <!-- 返回按钮 -->
    <button class="back-btn" @click="goBack">
      <span class="back-icon">←</span> 返回
    </button>

    <!-- 订单状态卡片 -->
    <div class="status-card">
      <div class="status-icon">{{ getStatusIcon(order.status) }}</div>
      <div class="status-info">
        <h2>{{ getStatusTitle(order.status) }}</h2>
        <p>{{ getStatusDesc(order.status) }}</p>
      </div>
      <!-- 倒计时 -->
      <div v-if="order.status === 'pending_payment'" class="countdown">
        <span class="countdown-label">剩余支付时间：</span>
        <span class="countdown-time">{{ formatTime(remainingTime) }}</span>
      </div>
    </div>

    <!-- 订单进度条 -->
    <div class="progress-bar">
      <div v-for="(step, index) in progressSteps" :key="index"
        :class="['step', { active: step.active, completed: step.completed }]">
        <div class="step-icon">{{ step.icon }}</div>
        <div class="step-label">{{ step.label }}</div>
        <div v-if="index < progressSteps.length - 1" class="step-line"></div>
      </div>
    </div>

    <!-- 收货地址 -->
    <div class="address-card">
      <h3>收货信息</h3>
      <div v-if="order.address" class="address-info">
        <p class="name-phone">
          <span>{{ order.address.name }}</span>
          <span>{{ order.address.phone }}</span>
        </p>
        <p class="address">{{ order.address.province }} {{ order.address.city }} {{ order.address.detail }}</p>
      </div>
      <div v-else class="address-info">
        <p class="name-phone" style="color: #909399;">暂无收货地址</p>
      </div>
    </div>

    <!-- 商品信息 -->
    <div class="products-card">
      <h3>商品信息</h3>
      <div class="product-list">
        <div v-for="item in order.items" :key="item.id" class="product-item">
          <img :src="item.image" :alt="item.name" />
          <div class="product-info">
            <p class="name">{{ item.name }}</p>
            <p class="spec">库存: {{ item.stock }}件</p>
          </div>
          <div class="product-price">
            <p class="price">¥{{ item.price }}</p>
            <p class="quantity">x{{ item.quantity }}</p>
          </div>
          <div class="product-total">
            <p>¥{{ (item.price * item.quantity).toFixed(2) }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 订单金额明细 -->
    <div class="amount-card">
      <h3>金额明细</h3>
      <div class="amount-items">
        <div class="amount-item">
          <span>商品总额</span>
          <span>¥{{ order.totalAmount }}</span>
        </div>
        <div class="amount-item">
          <span>运费</span>
          <span>¥0.00</span>
        </div>
        <div class="amount-item total">
          <span>实付款</span>
          <span class="total-amount">¥{{ order.totalAmount }}</span>
        </div>
      </div>
    </div>

    <!-- 订单信息 -->
    <div class="order-info-card">
      <h3>订单信息</h3>
      <div class="info-list">
        <div class="info-item">
          <span>订单编号</span>
          <span>{{ order.id }}</span>
          <button class="copy-btn" @click="copyOrderNo">复制</button>
        </div>
        <div class="info-item">
          <span>下单时间</span>
          <span>{{ order.createdAt }}</span>
        </div>
        <div class="info-item">
          <span>支付方式</span>
          <span>{{ order.paymentMethod || '-' }}</span>
        </div>
        <div class="info-item">
          <span>支付时间</span>
          <span>{{ order.paidAt || '-' }}</span>
        </div>
        <div class="info-item">
          <span>发货时间</span>
          <span>{{ order.shippedAt || order.shippedAt || '-' }}</span>
        </div>
        <div class="info-item">
          <span>物流单号</span>
          <span>{{ order.trackingNo || order.trackingNo || '-' }}</span>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="action-bar">
      <!-- 待支付操作 -->
      <template v-if="order.status === 'pending_payment'">
        <button class="btn-secondary" @click="handleCancel">取消订单</button>
        <button class="btn-primary" @click="handlePay(order.id)">立即支付</button>
      </template>

      <!-- 待发货操作 -->
      <template v-if="order.status === 'paid'">
        <button class="btn-secondary" @click="handleContactService">联系客服</button>
      </template>

      <!-- 待收货操作 -->
      <template v-if="order.status === 'shipped'">
        <button class="btn-secondary" @click="handleViewLogistics">查看物流</button>
        <button class="btn-primary" @click="handleConfirmReceipt">确认收货</button>
      </template>

      <!-- 已完成操作 -->
      <template v-if="order.status === 'completed'">
        <button class="btn-secondary" @click="handleBuyAgain">再次购买</button>
        <button class="btn-secondary" @click="handleReview">评价</button>
        <button class="btn-secondary" @click="handleApplyReturn">申请售后</button>
      </template>
    </div>
  </div>

  <!-- 移动端淘宝风格订单详情 -->
  <MobileOrderDetail v-else />
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrderStore } from '@/stores/order'
import { useMobileStore } from '@/stores/mobile'
import { ElMessage, ElMessageBox } from 'element-plus'
import MobileOrderDetail from './MobileOrderDetail.vue'

// ========== 路由 ==========
const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()
const mobileStore = useMobileStore()

// ========== 响应式数据 ==========
const orderId = ref(route.params.id)  // orderId：订单ID
const order = ref({})  // order：订单详情对象
const remainingTime = ref(0)  // 剩余支付时间（秒）
let countdownTimer = null  // 倒计时定时器

// 进度步骤配置
const progressSteps = ref([
  { icon: '📝', label: '待支付', active: false, completed: false },
  { icon: '✓', label: '待发货', active: false, completed: false },
  { icon: '🚚', label: '待收货', active: false, completed: false },
  { icon: '★', label: '已完成', active: false, completed: false }
])

/**
 * 格式化倒计时时间
 */
function formatTime(seconds) {
  if (seconds <= 0) return '00:00:00'

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/**
 * 更新倒计时
 */
function updateCountdown() {
  remainingTime.value = orderStore.getRemainingTime(orderId.value)

  // 如果时间到期，刷新订单信息
  if (remainingTime.value <= 0 && order.value.status === 'pending_payment') {
    order.value = orderStore.fetchOrderDetail(orderId.value)
    ElMessage.warning('订单已超时取消')
    clearInterval(countdownTimer)
  }
}

// ========== 方法 ==========

/**
 * 返回订单列表
 */
function goBack() {
  // TODO: 返回上一页或订单列表
  router.back()
}

/**
 * 获取状态图标
 */
function getStatusIcon(status) {
  const icons = {
    'pending_payment': '💳',
    'paid': '✓',
    'shipped': '🚚',
    'completed': '★'
  }
  return icons[status] || '📋'
}

/**
 * 获取状态标题
 */
function getStatusTitle(status) {
  const titles = {
    'pending_payment': '等待支付',
    'paid': '支付成功',
    'shipped': '商品已发货',
    'completed': '订单完成'
  }
  return titles[status] || '未知状态'
}

/**
 * 获取状态描述
 */
function getStatusDesc(status) {
  const descs = {
    'pending_payment': '请尽快完成支付',
    'paid': '商家正在准备发货',
    'shipped': '商品正在配送中',
    'completed': '订单已完成'
  }
  return descs[status] || ''
}

/**
 * 复制订单号
 */
function copyOrderNo() {
  // 复制订单号到剪贴板
  navigator.clipboard.writeText(order.value.id || '')
  ElMessage.success('订单号已复制')

}

/**
 * 立即支付
 */
function handlePay(orderId) {
  // 跳转到支付页面
  router.push(`/payment/${orderId}`)
}

/**
 * 取消订单
 */
function handleCancel() {
  // TODO: 调用取消订单接口
}

/**
 * 联系客服
 */
function handleContactService() {
  // TODO: 打开客服聊天窗口
}

/**
 * 查看物流
 */
function handleViewLogistics() {
  // TODO: 打开物流详情弹窗
}

/**
 * 确认收货
 */
function handleConfirmReceipt() {
  // TODO: 调用确认收货接口
}

/**
 * 再次购买
 */
function handleBuyAgain() {
  // TODO: 将订单商品加入购物车
}

/**
 * 评价订单
 */
function handleReview() {
  // TODO: 跳转到评价页面
}

/**
 * 申请售后
 */
function handleApplyReturn() {
  // TODO: 跳转到售后申请页面
}

/**
 * 加载订单详情
 */
function loadOrderDetail() {
  // TODO: 调用 store 方法获取订单详情
  const foundOrder = orderStore.fetchOrderDetail(orderId.value)
  if (foundOrder) {
    order.value = foundOrder
    updateProgress(order.value.status)
  }
}

/**
 * 更新进度条状态
 */
function updateProgress(status) {
  // TODO: 根据订单状态更新进度条
  const activeIndex = {
    'pending_payment': 0,
    'paid': 1,
    'shipped': 2,
    'completed': 3
  }[status] || 0
  progressSteps.value.forEach((step, index) => {
    step.active = index === activeIndex
    step.completed = index < activeIndex
  })
}

// ========== 生命周期 ==========
onMounted(() => {
  loadOrderDetail()

  // 启动倒计时
  updateCountdown()
  countdownTimer = setInterval(updateCountdown, 1000)
})

onUnmounted(() => {
  // 清除定时器
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
})
</script>

<style scoped>
.order-detail-page {
  min-height: calc(100vh - 120px);
  padding: 40px 60px;
}

.container {
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
}

/* 返回按钮 */
.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 20px;
  padding: 8px 16px;
  font-size: 14px;
  border: 2px solid #667eea;
  color: #667eea;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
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

/* 状态卡片 */
.status-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 30px;
  padding: 40px;
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
  border-radius: 20px;
  color: #fff;
  box-shadow: 0 8px 30px rgba(102, 126, 234, 0.3);
}

.status-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  font-size: 42px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  backdrop-filter: blur(10px);
}

.status-info {
  flex: 1;
}

.status-info h2 {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 12px 0;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.status-info p {
  font-size: 16px;
  opacity: 0.95;
  margin: 0;
  line-height: 1.6;
}

.status-card .countdown {
  position: absolute;
  top: 24px;
  right: 24px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 24px;
  font-size: 14px;
  font-weight: 600;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  gap: 8px;
}

.countdown-label {
  opacity: 0.9;
}

.countdown-time {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

/* 进度条 */
.progress-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 36px 40px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.step {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  z-index: 1;
}

.step-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  font-size: 22px;
  color: #c0c4cc;
  background: #f4f4f5;
  border-radius: 50%;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
}

.step.active .step-icon {
  color: #fff;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  transform: scale(1.1);
  box-shadow: 0 4px 20px rgba(64, 158, 255, 0.4);
}

.step.completed .step-icon {
  color: #fff;
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.3);
}

.step-label {
  margin-top: 12px;
  font-size: 15px;
  color: #909399;
  font-weight: 500;
  transition: all 0.3s;
}

.step.active .step-label {
  color: #409eff;
  font-weight: 700;
}

.step.completed .step-label {
  color: #67c23a;
  font-weight: 600;
}

.step-line {
  position: absolute;
  top: 28px;
  left: calc(50% + 28px);
  margin-left: 10px;
  /* 从图标右侧开始 */
  width: calc(100% - 56px - 28px);
  /* 减去图标的一半 */
  height: 3px;
  background: #e4e7ed;
  z-index: 0;
  border-radius: 2px;
  transition: all 0.4s;
}

.step.completed+.step .step-line,
.step.completed .step-line {
  background: linear-gradient(90deg, #67c23a 0%, #85ce61 100%);
}

/* 通用卡片样式 */
.address-card,
.products-card,
.amount-card,
.order-info-card {
  margin-bottom: 24px;
  padding: 30px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 16px;
}

.address-card h3,
.products-card h3,
.amount-card h3,
.order-info-card h3 {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
}

/* 收货地址 */
.address-info {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.name-phone {
  display: flex;
  gap: 20px;
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.address {
  font-size: 14px;
  color: #606266;
  margin: 0;
}

/* 商品列表 */
.product-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  gap: 16px;
}

.product-item img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  background: #fff;
}

.product-info {
  flex: 1;
}

.product-info .name {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 6px;
}

.product-info .spec {
  font-size: 13px;
  color: #909399;
  margin: 0;
}

.product-price {
  text-align: right;
}

.product-price .price {
  font-size: 18px;
  color: #f56c6c;
  font-weight: 600;
  margin-bottom: 4px;
}

.product-price .quantity {
  font-size: 13px;
  color: #909399;
  margin: 0;
}

.product-total {
  min-width: 100px;
  text-align: right;
  font-size: 18px;
  color: #f56c6c;
  font-weight: 600;
}

/* 金额明细 */
.amount-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.amount-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #606266;
}

.amount-item .discount {
  color: #67c23a;
}

.amount-item.total {
  padding-top: 16px;
  border-top: 1px dashed #e4e7ed;
}

.amount-item.total span:first-child {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.amount-item .total-amount {
  font-size: 24px;
  color: #f56c6c;
  font-weight: 600;
}

/* 订单信息 */
.info-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.info-item span:first-child {
  color: #909399;
  min-width: 80px;
}

.info-item span:nth-child(2) {
  color: #606266;
}

.copy-btn {
  padding: 4px 12px;
  font-size: 12px;
  color: #409eff;
  background: #ecf5ff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.copy-btn:hover {
  background: #d9ecff;
}

/* 底部操作栏 */
.action-bar {
  position: sticky;
  bottom: 0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  padding: 20px 30px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 16px;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
}

.action-bar button {
  padding: 10px 24px;
  font-size: 14px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-primary {
  color: #fff;
  background: #409eff;
  border: none;
}

.btn-primary:hover {
  background: #66b1ff;
}

.btn-secondary {
  color: #606266;
  background: #fff;
  border: 1px solid #dcdfe6;
}

.btn-secondary:hover {
  color: #409eff;
  border-color: #c6e2ff;
  background: #ecf5ff;
}

/* 响应式 */
@media (max-width: 768px) {
  .order-tabs {
    gap: 15px;
    font-size: 14px;
    overflow-x: auto;
  }

  .status-card {
    flex-direction: column;
    text-align: center;
    padding: 20px;
  }

  .status-card .countdown {
    position: static;
    margin-top: 15px;
  }

  .progress-bar {
    padding: 20px;
    overflow-x: auto;
  }

  .info-list {
    grid-template-columns: 1fr;
  }

  .action-bar {
    flex-wrap: wrap;
  }

  .product-item {
    flex-wrap: wrap;
  }

  .product-total {
    width: 100%;
    text-align: left;
    padding-top: 10px;
    border-top: 1px solid #e4e7ed;
  }
}
</style>
