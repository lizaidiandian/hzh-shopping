import { defineStore } from 'pinia'
import { ref, computed, onMounted } from 'vue'

const STORAGE_KEY = 'shopping-mall-orders'

export const useOrderStore = defineStore('order', () => {
  // ========== 状态 ==========
  const orders = ref([])

  // 从 localStorage 加载订单
  const loadOrders = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        orders.value = JSON.parse(saved)
        checkExpiredOrders() // 加载后检查过期订单
      }
    } catch (error) {
      console.error('加载订单失败:', error)
    }
  }

  // 保存订单到 localStorage
  const saveOrders = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders.value))
    } catch (error) {
      console.error('保存订单失败:', error)
    }
  }

  // ========== 订单状态枚举 ==========
  const OrderStatus = {
    PENDING_PAYMENT: 'pending_payment',  // 待支付
    PAID: 'paid',                           // 已支付
    PENDING_SHIPMENT: 'pending_shipment',   // 待发货
    SHIPPED: 'shipped',                     // 已发货
    COMPLETED: 'completed',                 // 已完成
    CANCELLED: 'cancelled'                  // 已取消
  }

  // ========== 计算属性 ==========

  // 所有订单
  const allOrders = computed(() => {
    return orders.value
  })

  // 待支付订单
  const pendingPaymentOrders = computed(() => {
    return orders.value.filter(order => order.status === OrderStatus.PENDING_PAYMENT)
  })

  // 待收货订单
  const pendingReceiptOrders = computed(() => {
    return orders.value.filter(order => order.status === OrderStatus.SHIPPED)
  })

  // 已完成订单
  const completedOrders = computed(() => {
    return orders.value.filter(order => order.status === OrderStatus.COMPLETED)
  })

  // ========== 方法 ==========

  /**
   * 检查并取消超过24小时的未支付订单
   */
  function checkExpiredOrders() {
    const now = new Date().getTime()
    const EXPIRY_TIME = 24 * 60 * 60 * 1000 // 24小时（毫秒）

    orders.value.forEach(order => {
      if (order.status === OrderStatus.PENDING_PAYMENT) {
        const createdAt = new Date(order.createdAt).getTime()
        if (now - createdAt > EXPIRY_TIME) {
          order.status = OrderStatus.CANCELLED
          order.cancelReason = '超时未支付'
        }
      }
    })
    saveOrders()
  }

  /**
   * 获取订单剩余支付时间（秒）
   */
  function getRemainingTime(orderId) {
    const order = orders.value.find(o => o.id === orderId)
    if (!order || order.status !== OrderStatus.PENDING_PAYMENT) {
      return 0
    }

    const now = new Date().getTime()
    const createdAt = new Date(order.createdAt).getTime()
    const EXPIRY_TIME = 24 * 60 * 60 * 1000 // 24小时
    const remaining = EXPIRY_TIME - (now - createdAt)

    return Math.max(0, Math.floor(remaining / 1000))
  }

  /**
   * 创建订单（从购物车结算）
   * @param {Array} cartData - 购物车数据
   * @param {Object} address - 收货地址
   */
  function createOrder(cartData, address) {
    const now = new Date()

    // ✅ 深拷贝每个商品，避免引用问题
    const items = cartData.map(item => ({ ...item }))

    const orderData = {
      id: 'ORD' + Date.now(),
      items: items,
      totalAmount: cartData.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      address: address,
      status: OrderStatus.PENDING_PAYMENT,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    }

    orders.value.unshift(orderData) // 新订单放在前面
    saveOrders()
    return orderData
  }

  /**
   * 获取订单详情
   * @param {string} orderId - 订单ID
   */
  function fetchOrderDetail(orderId) {
    return orders.value.find(order => order.id === orderId)
  }

  /**
   * 取消订单
   * @param {string} orderId - 订单ID
   */
  function cancelOrder(orderId) {
    const order = orders.value.find(o => o.id === orderId)
    if (order && order.status === OrderStatus.PENDING_PAYMENT) {
      order.status = OrderStatus.CANCELLED
      order.cancelReason = '用户取消'
      order.updatedAt = new Date().toISOString()
      saveOrders()
      return true
    }
    return false
  }

  /**
   * 确认收货
   * @param {string} orderId - 订单ID
   */
  function confirmReceipt(orderId) {
    const order = orders.value.find(o => o.id === orderId)
    if (order && order.status === OrderStatus.SHIPPED) {
      order.status = OrderStatus.COMPLETED
      order.updatedAt = new Date().toISOString()
      saveOrders()
      return true
    }
    return false
  }

  /**
   * 支付订单
   * @param {string} orderId - 订单ID
   * @param {string} paymentMethod - 支付方式
   */
  function payOrder(orderId, paymentMethod) {
    const order = orders.value.find(o => o.id === orderId)
    if (order && order.status === OrderStatus.PENDING_PAYMENT) {
      // 检查是否过期
      const remainingTime = getRemainingTime(orderId)
      if (remainingTime <= 0) {
        order.status = OrderStatus.CANCELLED
        order.cancelReason = '超时未支付'
        saveOrders()
        return false
      }

      order.status = OrderStatus.PAID
      order.paymentMethod = paymentMethod
      order.paidAt = new Date().toISOString()
      order.updatedAt = new Date().toISOString()
      saveOrders()
      return true
    }
    return false
  }

  /**
   * 再次购买（将订单商品加入购物车）
   * @param {string} orderId - 订单ID
   * @param {Function} addToCart - 购物车的添加方法
   */
  function buyAgain(orderId, addToCart) {
    const order = orders.value.find(o => o.id === orderId)
    if (order && order.items) {
      order.items.forEach(item => {
        addToCart(item)
      })
    }
  }

  // 初始化
  onMounted(() => {
    loadOrders()
    // 每分钟检查一次过期订单
    setInterval(checkExpiredOrders, 60 * 1000)
  })

  // 首次加载
  loadOrders()

  return {
    // 状态
    orders,
    // 枚举
    OrderStatus,
    // 计算属性
    allOrders,
    pendingPaymentOrders,
    pendingReceiptOrders,
    completedOrders,
    // 方法
    createOrder,
    fetchOrderDetail,
    cancelOrder,
    confirmReceipt,
    payOrder,
    buyAgain,
    getRemainingTime,
    checkExpiredOrders
  }
})
