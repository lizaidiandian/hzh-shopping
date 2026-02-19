import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  interface CartItem {
    id:number | string,
    name:string,
    price:number,
    quantity: number
  }
  // 购物车商品列表
  const cartItems = ref<CartItem[]>([
    {id:1,name:'商品1',price:100,quantity:2},
  ])

  // 计算总价
  const totalPrice = computed(() => {
    return cartItems.value.reduce((total, item) => {
      return total + item.price * item.quantity
    }, 0)
  })

  // 计算总数量
  const totalQuantity = computed(() => {
    return cartItems.value.reduce((total, item) => {
      return total + item.quantity
    }, 0)
  })

  // 添加商品到购物车
  const addToCart = (product) => {
    const existingItem = cartItems.value.find(item => item.id === product.id)

    if (existingItem) {
      existingItem.quantity += product.quantity || 1
    } else {
      // ✅ 明确创建新对象，不用展开避免引用问题
      const newItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: product.quantity || 1,
        image: product.image || '',
        stock: product.stock || 0
      }
      cartItems.value.push(newItem)
      localStorage.setItem('cart', JSON.stringify(cartItems.value))
    }

    // 保存到 localStorage
    saveToLocalStorage()
  }

  // 从购物车移除商品
  const removeFromCart = (productId:number) => {
    const index = cartItems.value.findIndex(item => item.id === productId)
    if (index > -1) {
      cartItems.value.splice(index, 1)
      saveToLocalStorage()
    }
  }

  // 更新商品数量
  const updateQuantity = (productId, quantity) => {
    const item = cartItems.value.find(item => item.id === productId)
    if (item) {
      item.quantity = quantity
      if (item.quantity <= 0) {
        removeFromCart(productId)
      } else {
        saveToLocalStorage()
      }
    }
  }

  // 清空购物车
  const clearCart = () => {
    cartItems.value = []
    saveToLocalStorage()
  }

  // 保存到 localStorage
  const saveToLocalStorage = () => {
    localStorage.setItem('cart', JSON.stringify(cartItems.value))
  }

  // 从 localStorage 加载
  const loadFromLocalStorage = () => {
    const savedCart = localStorage.getItem('cart')
    if (savedCart) {
      cartItems.value = JSON.parse(savedCart)
    }
  }

  // 初始化时加载
  loadFromLocalStorage()

  return {
    cartItems,
    totalPrice,
    totalQuantity,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart
  }
})
