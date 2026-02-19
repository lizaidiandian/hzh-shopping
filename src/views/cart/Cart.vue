<template>
  <div class="cart">
    <div class="container">
      <h1>购物车</h1>

      <el-empty v-if="cartStore.cartItems.length === 0" description="购物车为空">
        <el-button type="primary" @click="router.push('/products')">去购物</el-button>
      </el-empty>

      <div v-else>
        <el-card>
          <el-table :data="cartStore.cartItems">
            <el-table-column prop="name" label="商品" width="300">
              <template #default="{ row }">
                <div class="product-info">
                  <img :src="row.image" :alt="row.name" />
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="price" label="单价" width="120">
              <template #default="{ row }">
                ¥{{ row.price }}
              </template>
            </el-table-column>
            <el-table-column label="数量" width="180">
              <template #default="{ row }">
                <el-input-number :model-value="row.quantity" @change="(val) => cartStore.updateQuantity(row.id, val)"
                  :min="1" :max="row.stock" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="小计" width="120">
              <template #default="{ row }">
                ¥{{ row.price * row.quantity }}
              </template>
            </el-table-column>
            <el-table-column label="操作">
              <template #default="{ row }">
                <el-button type="danger" size="small" @click="handleRemove(row.id)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="cart-footer">
            <div class="total">
              <span>总计：</span>
              <span class="price">¥{{ cartStore.totalPrice }}</span>
            </div>
            <el-button type="primary" size="large" @click="handleCheckout">
              结算
            </el-button>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'  // useRouter：使用路由器
import { useCartStore } from '../../stores/cart'  // useCartStore：使用购物车状态管理
import { useOrderStore } from '../../stores/order'
import { ElMessage, ElMessageBox } from 'element-plus'  // ElMessage：消息提示，ElMessageBox：消息弹窗

const router = useRouter()  // router：路由器实例
const cartStore = useCartStore()  // cartStore：购物车状态管理实例
const orderStore = useOrderStore()  // orderStore：订单状态管理实例

// TODO: 删除购物车商品（handle：处理，remove：移除）
const handleRemove = (id) => {  // id：商品ID
  cartStore.removeFromCart(id)  // removeFromCart：从购物车移除
}

// TODO: 结算（checkout：结算/结账）
const handleCheckout = () => {
  const order = orderStore.createOrder(cartStore.cartItems, null)  // 创建订单
  cartStore.clearCart()  // 清空购物车
  router.push(`/payment/${order.id}`)  // 跳转到支付页
}

// TODO: 跳转到商品列表（goTo：跳转到，list：列表）
const goToProductList = () => {
  router.push('/products')  // 跳转到商品列表页
}
</script>

<style scoped>
.cart {
  min-height: calc(100vh - 120px);
  min-width: 1200px;
  padding: 40px 0;
  background: #f5f7fa;
}

.container {
  width: 100%;
  min-width: 1200px;
  padding: 0 60px;
}

h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

:deep(.el-card) {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.el-card__body) {
  padding: 30px;
}

:deep(.el-table) {
  border-radius: 12px;
  overflow: hidden;
}

:deep(.el-table th) {
  background: #fafafa;
  color: #606266;
  font-weight: 600;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.product-info img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.product-info span {
  font-weight: 500;
  color: #303133;
}

.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 30px;
  padding-top: 24px;
  border-top: 2px solid #e4e7ed;
}

.total {
  font-size: 18px;
  color: #606266;
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.total .price {
  color: #ff4757;
  font-size: 32px;
  font-weight: 700;
}

:deep(.el-button--large) {
  padding: 14px 40px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s;
}

:deep(.el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}
</style>
