import { createRouter, createWebHistory } from 'vue-router'  // router：路由器，history：历史记录

const routes = [  // routes：路由（复数）
  {
    path: '/',  // path：路径
    name: 'Home',  // name：名称
    component: () => import('../views/home/Home.vue')  // component：组件，import：导入
  },
  {
    path: '/products',
    name: 'ProductList',  // ProductList：商品列表
    component: () => import('../views/product/ProductList.vue')
  },
  {
    path: '/product/:id',  // :id：动态参数（id为变量）
    name: 'ProductDetail',  // ProductDetail：商品详情
    component: () => import('../views/product/ProductDetail.vue')
  },
  {
    path: '/history',
    name: 'ViewHistory',  // ViewHistory：浏览历史
    component: () => import('../views/history/ViewHistory.vue')
  },
  {
    path: '/favorites',
    name: 'Favorites',  // Favorites：收藏夹
    component: () => import('../views/user/Favorites.vue')
  },
  {
    path: '/cart',
    name: 'Cart',  // Cart：购物车
    component: () => import('../views/cart/Cart.vue')
  },
  {
    path: '/login',
    name: 'Login',  // Login：登录
    component: () => import('../views/user/Login.vue')
  },
  {
    path: '/user',
    name: 'UserCenter',  // UserCenter：用户中心
    component: () => import('../views/user/UserCenter.vue'),
    meta: { requiresAuth: true }  // meta：元数据，requiresAuth：需要认证（auth：authentication认证）
  },
  {
    path: '/address',
    name: 'AddressManage',  // AddressManage：地址管理
    component: () => import('../views/address/AddressManage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/address/add',
    name: 'AddressAdd',  // AddressAdd：添加地址
    component: () => import('../views/address/AddressAdd.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/order',
    name: 'OrderList',  // OrderList：订单列表
    component: () => import('../views/order/OrderList.vue')
  },
  {
    path: '/order/:id',
    name: 'OrderDetail',  // OrderDetail：订单详情
    component: () => import('../views/order/OrderDetail.vue')
  },
  {
    path: '/payment/:orderId',
    name: 'Payment',  // Payment：支付
    component: () => import('../views/payment/Payment.vue')
  }
]

const router = createRouter({  // create：创建，router：路由器
  history: createWebHistory(),  // history：历史记录模式（WebHistory：网页历史）
  routes,  // routes：路由配置
  scrollBehavior(to, from, savedPosition) {
    // 如果有保存的位置（比如浏览器后退），返回到保存的位置
    if (savedPosition) {
      return savedPosition
    }
    // 否则滚动到顶部
    return { top: 0, behavior: 'smooth' }
  }
})

// 路由守卫 - 简单的认证检查（guard：守卫，beforeEach：每个路由进入前）
router.beforeEach((to, from, next) => {  // to：目标路由，from：来源路由，next：下一步
  if (to.meta.requiresAuth) {  // meta：元数据，requiresAuth：需要认证
    const token = localStorage.getItem('token')  // token：令牌，localStorage：本地存储
    if (token) {  // if：如果有令牌
      next()  // next()：继续导航
    } else {
      next('/login')  // next('/login')：跳转到登录页
    }
  } else {
    next()  // 不需要认证，直接通过
  }
})

export default router  // export：导出，default：默认
