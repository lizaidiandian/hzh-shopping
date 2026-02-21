<template>
  <div class="taobao-product-list">
    <!-- 顶部搜索栏 -->
    <div class="search-header">
      <div class="search-bar">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="搜索商品"
          @keyup.enter="handleSearch"
        />
      </div>
    </div>

    <div class="list-container">
      <!-- 左侧分类栏 -->
      <div class="category-sidebar">
        <div
          v-for="category in categories"
          :key="category"
          :class="['category-item', { active: selectedCategory === category }]"
          @click="selectCategory(category)"
        >
          {{ category }}
        </div>
      </div>

      <!-- 右侧商品列表 -->
      <div class="product-content">
        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div
            :class="['filter-option', { active: sortBy === 'default' }]"
            @click="sortBy = 'default'"
          >
            综合
          </div>
          <div
            :class="['filter-option', { active: sortBy === 'sales' }]"
            @click="sortBy = 'sales'"
          >
            销量
          </div>
          <div
            :class="['filter-option', { active: sortBy === 'price' }]"
            @click="togglePriceSort"
          >
            价格
            <span v-if="sortBy === 'price'" class="sort-icon">{{ priceAsc ? '↑' : '↓' }}</span>
          </div>
        </div>

        <!-- 商品网格 -->
        <div class="product-grid">
          <div
            v-for="product in filteredProducts"
            :key="product.id"
            class="product-item"
            @click="goToProduct(product.id)"
          >
            <div class="product-image">
              <img :src="product.image" :alt="product.name" />
            </div>
            <div class="product-info">
              <p class="product-title">{{ product.name }}</p>
              <div class="product-footer">
                <span class="price">¥{{ product.price }}</span>
                <span class="sales">{{ getRandomSales() }}人付款</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="filteredProducts.length === 0" class="empty-state">
          <p>暂无商品</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useProductStore } from '@/stores/product'

const router = useRouter()
const route = useRoute()
const productStore = useProductStore()

const searchKeyword = ref('')
const selectedCategory = ref('全部')
const sortBy = ref('default')
const priceAsc = ref(false)

const categories = computed(() => {
  return ['全部', ...productStore.getCategories()]
})

const filteredProducts = computed(() => {
  let products = productStore.products

  // 分类筛选
  if (selectedCategory.value !== '全部') {
    products = products.filter(p => p.category === selectedCategory.value)
  }

  // 搜索筛选
  if (searchKeyword.value) {
    products = products.filter(p =>
      p.name.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  // 排序
  if (sortBy.value === 'price') {
    products = [...products].sort((a, b) =>
      priceAsc.value ? a.price - b.price : b.price - a.price
    )
  } else if (sortBy.value === 'sales') {
    products = [...products].sort((a, b) => b.stock - a.stock)
  }

  return products
})

const selectCategory = (category) => {
  selectedCategory.value = category
}

const togglePriceSort = () => {
  if (sortBy.value === 'price') {
    priceAsc.value = !priceAsc.value
  } else {
    sortBy.value = 'price'
    priceAsc.value = true
  }
}

const handleSearch = () => {
  // 搜索已经在 computed 中处理
}

const goToProduct = (id) => {
  router.push(`/product/${id}`)
}

const getRandomSales = () => {
  return Math.floor(Math.random() * 5000) + 100
}

// 从 URL 读取分类和搜索关键词
onMounted(() => {
  if (route.query.category) {
    selectedCategory.value = route.query.category
  }
  if (route.query.search) {
    searchKeyword.value = route.query.search
  }
})
</script>

<style scoped>
.taobao-product-list {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 60px;
}

/* 搜索栏 */
.search-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
  padding: 8px 12px;
  border-bottom: 1px solid #eee;
}

.search-bar {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 18px;
  padding: 8px 12px;
  height: 36px;
}

.search-icon {
  font-size: 16px;
  margin-right: 6px;
}

.search-bar input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 14px;
  color: #333;
  background: transparent;
}

/* 主容器 */
.list-container {
  display: flex;
  min-height: calc(100vh - 52px);
}

/* 左侧分类栏 */
.category-sidebar {
  width: 85px;
  background: #fff;
  overflow-y: auto;
  flex-shrink: 0;
}

.category-item {
  padding: 16px 8px;
  text-align: center;
  font-size: 13px;
  color: #666;
  border-left: 3px solid transparent;
  cursor: pointer;
  transition: all 0.3s;
}

.category-item.active {
  color: #ff5000;
  background: #fff5f0;
  border-left-color: #ff5000;
  font-weight: 600;
}

/* 右侧内容区 */
.product-content {
  flex: 1;
  min-width: 0;
}

/* 筛选栏 */
.filter-bar {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  background: #fff;
  padding: 10px 12px;
  border-bottom: 1px solid #eee;
}

.filter-option {
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #666;
  cursor: pointer;
  position: relative;
}

.filter-option.active {
  color: #ff5000;
  font-weight: 600;
}

.sort-icon {
  margin-left: 2px;
}

/* 商品网格 */
.product-grid {
  display: flex;
  flex-wrap: wrap;
  padding: 8px 6px;
  gap: 8px;
}

.product-item {
  width: calc(50% - 4px);
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
}

.product-image {
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  padding: 8px;
}

.product-title {
  font-size: 12px;
  color: #333;
  line-height: 1.4;
  height: 34px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  margin: 0 0 6px;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-size: 15px;
  font-weight: 700;
  color: #ff5000;
}

.price::before {
  content: '¥';
  font-size: 11px;
}

.sales {
  font-size: 10px;
  color: #999;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}
</style>
