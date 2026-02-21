<template>
  <!-- 桌面端购物车 -->
  <div v-if="!mobileStore.isMobile" class="cart">
    <div class="container">
      <h1>购物车</h1>

      <el-empty v-if="cartStore.cartItems.length === 0" description="购物车为空">
        <el-button type="primary" @click="router.push('/products')">去购物</el-button>
      </el-empty>

      <div v-else>
        <!-- 桌面端表格 -->
        <el-card class="desktop-cart">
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

  <!-- 移动端淘宝风格购物车 -->
  <MobileCart v-else />
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import { useOrderStore } from '../../stores/order'
import { useMobileStore } from '@/stores/mobile'
import { ElMessage, ElMessageBox } from 'element-plus'
import MobileCart from './MobileCart.vue'

const router = useRouter()
const cartStore = useCartStore()
const orderStore = useOrderStore()
const mobileStore = useMobileStore()

const handleRemove = (id) => {
  cartStore.removeFromCart(id)
}

const handleCheckout = () => {
  const order = orderStore.createOrder(cartStore.cartItems, null)
  cartStore.clearCart()
  router.push(`/payment/${order.id}`)
}

const goToProductList = () => {
  router.push('/products')
}
</script>

<style scoped>
.cart {
  min-height: calc(100vh - 120px);
  padding: 40px 0;
  background: #f5f7fa;
}

.container {
  width: 100%;
  padding: 0 60px;
}

h1 {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 30px;
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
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

/* 移动端卡片布局 */
.mobile-cart {
  display: none;
}

.mobile-cart .cart-item {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  display: flex;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.mobile-cart .item-image img {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}

.mobile-cart .item-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mobile-cart .item-details h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.mobile-cart .item-price {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #ff4757;
}

.mobile-cart .item-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.mobile-cart .item-subtotal {
  margin: 0;
  font-size: 14px;
  color: #909399;
  text-align: right;
}

.mobile-cart .mobile-footer {
  margin-top: 20px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .cart {
    padding: 20px 0;
  }

  .container {
    padding: 0 16px;
  }

  h1 {
    font-size: 24px;
    margin-bottom: 20px;
  }

  /* 隐藏桌面端表格 */
  .desktop-cart {
    display: none;
  }

  /* 显示移动端卡片 */
  .mobile-cart {
    display: block;
  }

  .mobile-cart .cart-item {
    padding: 12px;
  }

  .mobile-cart .item-image img {
    width: 80px;
    height: 80px;
  }

  .mobile-cart .item-details h3 {
    font-size: 14px;
  }

  .mobile-cart .item-price {
    font-size: 16px;
  }

  .mobile-cart .mobile-footer :deep(.el-card__body) {
    padding: 16px;
  }

  .total {
    font-size: 16px;
  }

  .total .price {
    font-size: 24px;
  }
}

@media (max-width: 480px) {
  .mobile-cart .cart-item {
    flex-direction: column;
  }

  .mobile-cart .item-image img {
    width: 100%;
    height: 150px;
  }
}
</style>
