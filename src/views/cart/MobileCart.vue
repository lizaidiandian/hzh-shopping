<template>
  <div class="taobao-cart">
    <!-- 顶部栏 -->
    <div class="cart-header">
      <h1>购物车</h1>
      <span v-if="cartItems.length > 0" class="edit-btn" @click="toggleEditMode">
        {{ isEditMode ? '完成' : '编辑' }}
      </span>
    </div>

    <!-- 购物车列表 -->
    <div v-if="cartItems.length > 0" class="cart-content">
      <div
        v-for="item in cartItems"
        :key="item.id"
        class="cart-item"
        @click="goToProduct(item.id)"
      >
        <div class="item-checkbox" @click.stop>
          <el-checkbox v-model="item.selected" />
        </div>
        <div class="item-image">
          <img :src="item.image" :alt="item.name" />
        </div>
        <div class="item-info">
          <p class="item-title">{{ item.name }}</p>
          <p class="item-spec">{{ item.spec || '默认规格' }}</p>
          <div class="item-footer">
            <span class="item-price">¥{{ item.price }}</span>
            <div class="quantity-control" @click.stop>
              <button class="quantity-btn" @click="decreaseQuantity(item)">-</button>
              <span class="quantity-num">{{ item.quantity }}</span>
              <button class="quantity-btn" @click="increaseQuantity(item)">+</button>
            </div>
          </div>
        </div>
        <div v-if="isEditMode" class="item-delete" @click.stop="removeItem(item.id)">
          删除
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-cart">
      <div class="empty-icon">🛒</div>
      <p>购物车还是空的</p>
      <button class="go-shopping-btn" @click="router.push('/products')">
        去逛逛
      </button>
    </div>

    <!-- 底部结算栏 -->
    <div v-if="cartItems.length > 0" class="checkout-bar">
      <label class="select-all">
        <el-checkbox v-model="allSelected" />
        <span>全选</span>
      </label>
      <div class="checkout-info">
        <div class="total">
          <span>合计:</span>
          <span class="total-price">¥{{ totalPrice }}</span>
        </div>
        <button class="checkout-btn" :disabled="selectedCount === 0" @click="handleCheckout">
          结算({{ selectedCount }})
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useOrderStore } from '@/stores/order'
import { ElMessageBox, ElMessage } from 'element-plus'

const router = useRouter()
const cartStore = useCartStore()
const orderStore = useOrderStore()

const isEditMode = ref(false)

const cartItems = ref(
  cartStore.cartItems.map(item => ({ ...item, selected: false }))
)

const selectedCount = computed(() =>
  cartItems.value.filter(item => item.selected).length
)

const totalPrice = computed(() => {
  return cartItems.value
    .filter(item => item.selected)
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
    .toFixed(2)
})

const allSelected = computed({
  get: () => cartItems.value.length > 0 && cartItems.value.every(item => item.selected),
  set: (value) => {
    cartItems.value.forEach(item => item.selected = value)
  }
})

const toggleEditMode = () => {
  isEditMode.value = !isEditMode.value
}

const increaseQuantity = (item) => {
  if (item.quantity < item.stock) {
    item.quantity++
    cartStore.updateQuantity(item.id, item.quantity)
  }
}

const decreaseQuantity = (item) => {
  if (item.quantity > 1) {
    item.quantity--
    cartStore.updateQuantity(item.id, item.quantity)
  }
}

const removeItem = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这个商品吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    cartItems.value = cartItems.value.filter(item => item.id !== id)
    cartStore.removeFromCart(id)
  } catch {
    // 用户取消
  }
}

const goToProduct = (id) => {
  router.push(`/product/${id}`)
}

const handleCheckout = () => {
  const selectedItems = cartItems.value.filter(item => item.selected)
  if (selectedItems.length === 0) {
    ElMessage.warning('请先选择要结算的商品')
    return
  }

  // 创建订单
  const orderItems = selectedItems.map(item => ({
    id: item.id,
    name: item.name,
    price: item.price,
    image: item.image,
    quantity: item.quantity,
    stock: item.stock
  }))

  const order = orderStore.createOrder(orderItems, null)

  // 显示成功提示
  ElMessage.success('订单创建成功，正在跳转支付...')

  // 清空购物车中已选中的商品
  selectedItems.forEach(item => {
    cartStore.removeFromCart(item.id)
  })

  // 跳转到支付页面
  router.push(`/payment/${order.id}`)
}
</script>

<style scoped>
.taobao-cart {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 60px;
}

/* 顶部栏 */
.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
  border-bottom: 1px solid #eee;
}

.cart-header h1 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.edit-btn {
  font-size: 14px;
  color: #666;
}

/* 购物车内容 */
.cart-content {
  padding: 8px 0;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 8px;
  background: #fff;
  gap: 12px;
}

.item-checkbox {
  flex-shrink: 0;
}

.item-image {
  flex-shrink: 0;
  width: 90px;
  height: 90px;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
  background: #f5f5f5;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-title {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  margin: 0 0 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  height: 38px;
}

.item-spec {
  font-size: 12px;
  color: #999;
  margin: 0 0 8px;
}

.item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-price {
  font-size: 16px;
  font-weight: 700;
  color: #ff5000;
}

.item-price::before {
  content: '¥';
  font-size: 12px;
}

.quantity-control {
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;
}

.quantity-btn {
  width: 28px;
  height: 26px;
  border: none;
  background: #fff;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  line-height: 1;
}

.quantity-btn:active {
  background: #f5f5f5;
}

.quantity-num {
  width: 36px;
  text-align: center;
  font-size: 13px;
  color: #333;
  border-left: 1px solid #ddd;
  border-right: 1px solid #ddd;
}

.item-delete {
  flex-shrink: 0;
  padding: 6px 12px;
  font-size: 14px;
  color: #999;
  cursor: pointer;
}

/* 空状态 */
.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 120px);
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 16px;
}

.empty-cart p {
  font-size: 14px;
  color: #999;
  margin: 0 0 24px;
}

.go-shopping-btn {
  padding: 10px 32px;
  background: #ff5000;
  color: #fff;
  border: none;
  border-radius: 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

/* 底部结算栏 */
.checkout-bar {
  position: fixed;
  bottom: 60px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fff;
  border-top: 1px solid #eee;
  z-index: 100;
}

.select-all {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  user-select: none;
}

.select-all:hover {
  opacity: 0.8;
}

.checkout-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.total {
  font-size: 13px;
  color: #666;
}

.total-price {
  font-size: 18px;
  font-weight: 700;
  color: #ff5000;
}

.total-price::before {
  content: '¥';
  font-size: 13px;
}

.checkout-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #ff5000 0%, #ff6b00 100%);
  color: #fff;
  border: none;
  border-radius: 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.checkout-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
