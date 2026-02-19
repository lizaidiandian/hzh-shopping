<template>
  <div class="payment-page">
    <div class="container">
      <!-- 返回按钮 -->
      <div class="back-btn" @click="goBack">
        <span>← 返回订单详情</span>
      </div>

      <!-- 订单金额卡片 -->
      <el-card class="amount-card">
        <div class="amount-info">
          <p class="label">支付金额</p>
          <p class="amount">¥{{ orderAmount }}</p>
          <p class="order-no">订单号：{{ orderId }}</p>
        </div>
      </el-card>

      <!-- 支付方式选择 -->
      <el-card class="payment-method-card">
        <template #header>
          <div class="card-header">
            <span class="title">选择支付方式</span>
          </div>
        </template>

        <div class="payment-methods">
          <div
            v-for="method in paymentMethods"
            :key="method.id"
            :class="['method-item', { active: selectedMethod === method.id }]"
            @click="selectPaymentMethod(method.id)"
          >
            <div class="method-icon">{{ method.icon }}</div>
            <div class="method-info">
              <p class="method-name">{{ method.name }}</p>
              <p class="method-desc">{{ method.description }}</p>
            </div>
            <div class="method-check">
              <el-radio v-model="selectedMethod" :label="method.id" />
            </div>
          </div>
        </div>
      </el-card>

      <!-- 支付按钮 -->
      <div class="payment-actions">
        <el-button type="primary" size="large" class="pay-button" @click="handlePay">
          确认支付 ¥{{ orderAmount }}
        </el-button>
        <p class="tips">点击支付即表示您同意《支付服务协议》</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useOrderStore } from '@/stores/order'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()
const orderStore = useOrderStore()

// 响应式数据
const orderId = ref('')
const orderAmount = ref('0.00')
const selectedMethod = ref('alipay')

// 支付方式列表
const paymentMethods = ref([
  {
    id: 'alipay',
    name: '支付宝',
    description: '推荐使用支付宝支付',
    icon: '💳'
  },
  {
    id: 'wechat',
    name: '微信支付',
    description: '使用微信扫码支付',
    icon: '💚'
  },
  {
    id: 'card',
    name: '银行卡',
    description: '支持储蓄卡和信用卡',
    icon: '💳'
  }
])

// 选择支付方式
const selectPaymentMethod = (methodId) => {
  selectedMethod.value = methodId
}

// 返回订单详情
const goBack = () => {
  router.push(`/order/${orderId.value}`)
}

// 处理支付
const handlePay = async () => {
  if (!selectedMethod.value) {
    ElMessage.warning('请选择支付方式')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确认使用 ${paymentMethods.value.find(m => m.id === selectedMethod.value)?.name} 支付 ¥${orderAmount.value}？`,
      '确认支付',
      {
        confirmButtonText: '确认支付',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 调用支付方法
    const success = orderStore.payOrder(orderId.value, selectedMethod.value)

    if (success) {
      ElMessage.success('支付成功！')

      // 延迟跳转，让用户看到成功提示
      setTimeout(() => {
        router.push(`/order/${orderId.value}`)
      }, 1500)
    } else {
      ElMessage.error('支付失败，请重试')
    }
  } catch {
    // 用户取消支付，跳转到订单详情页
    ElMessage.info('已取消支付')
    router.push(`/order/${orderId.value}`)
  }
}

// 初始化数据
onMounted(() => {
  orderId.value = route.params.orderId || route.query.orderId || ''

  // 如果没有订单ID，返回订单列表
  if (!orderId.value) {
    ElMessage.error('订单信息不存在')
    router.push('/order')
    return
  }

  // 从订单 store 中获取订单信息
  const order = orderStore.fetchOrderDetail(orderId.value)

  if (order) {
    orderAmount.value = order.totalAmount?.toFixed(2) || '0.00'
  } else {
    ElMessage.error('订单不存在')
    router.push('/order')
  }
})
</script>

<style scoped>
.payment-page {
  min-height: calc(100vh - 120px);
  min-width: 1200px;
  padding: 40px 0;
  background: #f5f7fa;
}

.container {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 返回按钮 */
.back-btn {
  display: inline-flex;
  align-items: center;
  margin-bottom: 20px;
  color: #409eff;
  cursor: pointer;
  transition: color 0.3s;
}

.back-btn:hover {
  color: #66b1ff;
}

.back-btn span {
  font-size: 14px;
  font-weight: 500;
}

/* 金额卡片 */
.amount-card {
  margin-bottom: 24px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.amount-card .el-card__body) {
  padding: 40px;
}

.amount-info {
  text-align: center;
}

.amount-info .label {
  font-size: 16px;
  color: #606266;
  margin: 0 0 16px 0;
}

.amount-info .amount {
  font-size: 48px;
  font-weight: 700;
  color: #ff4757;
  margin: 0 0 16px 0;
  background: linear-gradient(135deg, #ff4757 0%, #ff6b81 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.amount-info .order-no {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 支付方式卡片 */
.payment-method-card {
  margin-bottom: 24px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.payment-method-card .el-card__header) {
  padding: 24px 30px;
  border-bottom: 1px solid #f0f0f0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

/* 支付方式列表 */
.payment-methods {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.method-item {
  display: flex;
  align-items: center;
  padding: 20px;
  border: 2px solid #e4e7ed;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  background: #fff;
}

.method-item:hover {
  border-color: #409eff;
  background: #ecf5ff;
  transform: translateX(4px);
}

.method-item.active {
  border-color: #409eff;
  background: #ecf5ff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
}

.method-icon {
  font-size: 42px;
  margin-right: 20px;
  flex-shrink: 0;
}

.method-info {
  flex: 1;
}

.method-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 6px 0;
}

.method-desc {
  font-size: 13px;
  color: #909399;
  margin: 0;
}

.method-check {
  flex-shrink: 0;
}

/* 支付按钮区域 */
.payment-actions {
  text-align: center;
  padding: 20px 0;
}

.pay-button {
  width: 100%;
  max-width: 400px;
  height: 56px;
  font-size: 18px;
  font-weight: 600;
  border-radius: 12px;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  border: none;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.3);
  transition: all 0.3s;
}

.pay-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(64, 158, 255, 0.4);
}

.pay-button:active {
  transform: translateY(0);
}

.tips {
  margin-top: 16px;
  font-size: 12px;
  color: #909399;
}

/* 响应式 */
@media (max-width: 768px) {
  .container {
    padding: 0 16px;
  }

  .amount-info .amount {
    font-size: 36px;
  }

  .method-item {
    padding: 16px;
  }

  .method-icon {
    font-size: 36px;
    margin-right: 16px;
  }

  .pay-button {
    height: 48px;
    font-size: 16px;
  }
}
</style>
