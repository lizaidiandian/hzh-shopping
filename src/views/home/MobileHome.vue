<template>
  <div class="taobao-home">
    <!-- 顶部搜索栏 -->
    <div class="search-header">
      <div class="search-bar">
        <span class="search-icon">🔍</span>
        <input v-model="searchKeyword" type="text" placeholder="搜索商品" @keyup.enter="handleSearch"
          @focus="showSearchHistory = true" />
        <span v-if="searchKeyword" class="clear-icon" @click="searchKeyword = ''">✕</span>
      </div>
    </div>

    <!-- 搜索历史弹窗 -->
    <div v-if="showSearchHistory && searchHistory.length > 0" class="search-history-overlay"
      @click="showSearchHistory = false">
      <div class="search-history-panel" @click.stop>
        <div class="history-header">
          <span>搜索历史</span>
          <span class="clear-history" @click="clearHistory">清空</span>
        </div>
        <div class="history-tags">
          <span v-for="(keyword, index) in searchHistory" :key="index" class="history-tag"
            @click="searchKeyword = keyword; handleSearch(); showSearchHistory = false">
            {{ keyword }}
          </span>
        </div>
      </div>
    </div>

    <div class="home-content" @click="showSearchHistory = false">
      <!-- 轮播图 -->
      <div class="banner-section">
        <el-carousel height="70" indicator-position="none" :autoplay="true">
          <el-carousel-item v-for="item in banners" :key="item.id">
            <div class="banner-item" :style="{ background: item.color }">
              <h3>{{ item.title }}</h3>
              <p>{{ item.desc }}</p>
            </div>
          </el-carousel-item>
        </el-carousel>
      </div>

      <!-- 分类图标导航 -->
      <div class="category-nav">
        <div v-for="category in categories" :key="category.id" class="category-item"
          @click="goToCategory(category.name)">
          <div class="category-icon">{{ category.icon }}</div>
          <span class="category-name">{{ category.name }}</span>
        </div>
      </div>

      <!-- 推荐/热卖商品 -->
      <div class="recommend-section">
        <div class="section-header">
          <div class="section-title">猜你喜欢</div>
        </div>

        <div class="waterfall-container">
          <div v-for="product in products" :key="product.id" class="product-item" @click="goToProduct(product.id)">
            <div class="product-image">
              <img :src="product.image" :alt="product.name" />
            </div>
            <div class="product-info">
              <p class="product-title">{{ product.name }}</p>
              <div class="product-tags" v-if="product.tags && product.tags.length > 0">
                <span v-for="tag in product.tags.slice(0, 2)" :key="tag" class="tag" :class="getTagClass(tag)">
                  {{ tag }}
                </span>
              </div>
              <div class="product-footer">
                <span class="price">¥{{ product.price }}</span>
                <span class="sales">{{ getRandomSales() }}人付款</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 加载更多 -->
        <div v-if="hasMore" class="load-more" @click="loadMore">
          <span>加载更多</span>
        </div>
        <div v-else class="no-more">
          <span>没有更多了</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProductStore } from '@/stores/product'
import { useSearchHistoryStore } from '@/stores/searchHistory'

const router = useRouter()
const productStore = useProductStore()
const searchHistoryStore = useSearchHistoryStore()

const searchKeyword = ref('')
const showSearchHistory = ref(false)
const products = ref([])
const hasMore = ref(true)
const page = ref(1)

const banners = ref([
  { id: 1, title: '新人专享', desc: '首单立减20元', color: 'linear-gradient(135deg, #ff6b6b 0%, #ff4757 100%)' },
  { id: 2, title: '限时秒杀', desc: '低至5折', color: 'linear-gradient(135deg, #ffa502 0%, #ff7f50 100%)' },
  { id: 3, title: '品牌特卖', desc: '精选大牌', color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }
])

const categories = ref([
  { id: 1, name: '手机', icon: '📱' },
  { id: 2, name: '电脑', icon: '💻' },
  { id: 3, name: '耳机', icon: '🎧' },
  { id: 4, name: '平板', icon: '📱' },
  { id: 5, name: '手表', icon: '⌚' },
  { id: 6, name: '音箱', icon: '🔊' },
  { id: 7, name: '配件', icon: '🔌' },
  { id: 8, name: '相机', icon: '📷' },
  { id: 9, name: '游戏机', icon: '🎮' },
  { id: 10, name: '智能家居', icon: '🏠' }
])

const searchHistory = ref(searchHistoryStore.searchHistory)

const loadProducts = () => {
  const moreProducts = productStore.products.slice(0, page.value * 10)
  products.value = moreProducts
  hasMore.value = moreProducts.length < productStore.products.length
}

const loadMore = () => {
  page.value++
  loadProducts()
}

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    searchHistoryStore.addHistory(searchKeyword.value.trim())
    searchHistory.value = searchHistoryStore.searchHistory
    router.push({
      path: '/products',
      query: { search: searchKeyword.value }
    })
  }
}

const goToCategory = (category) => {
  router.push({
    path: '/products',
    query: { category }
  })
}

const goToProduct = (id) => {
  router.push(`/product/${id}`)
}

const clearHistory = () => {
  searchHistoryStore.clearHistory()
  searchHistory.value = []
}

const getRandomSales = () => {
  return Math.floor(Math.random() * 5000) + 100
}

const getTagClass = (tag) => {
  const tagMap = {
    '新品': 'tag-new',
    '热销': 'tag-hot',
    '促销': 'tag-sale',
    '好评': 'tag-good'
  }
  return tagMap[tag] || 'tag-default'
}

onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
.taobao-home {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 60px;
}

/* 搜索栏 */
.search-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: linear-gradient(180deg, #ff5000 0%, #ff6b00 100%);
  padding: 8px 12px;
}

.search-bar {
  display: flex;
  align-items: center;
  background: #fff;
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

.search-bar input::placeholder {
  color: #999;
}

.clear-icon {
  font-size: 14px;
  color: #999;
  padding: 4px;
}

/* 搜索历史 */
.search-history-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 200;
}

.search-history-panel {
  position: absolute;
  top: 52px;
  left: 12px;
  right: 12px;
  background: #fff;
  border-radius: 12px;
  padding: 16px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.history-header span:first-child {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.clear-history {
  font-size: 12px;
  color: #999;
}

.history-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.history-tag {
  padding: 6px 12px;
  background: #f5f5f5;
  border-radius: 12px;
  font-size: 12px;
  color: #666;
}

/* 主内容区 */
.home-content {
  min-height: calc(100vh - 52px);
}

/* 轮播图 */
.banner-section {
  background: #fff;
  padding: 12px 0;
}

.banner-section :deep(.el-carousel__container) {
  height: 140px;
}

.banner-item {
  height: 140px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #fff;
  margin: 0 12px;
  border-radius: 12px;
}

.banner-item h3 {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 4px;
}

.banner-item p {
  font-size: 12px;
  opacity: 0.9;
}

/* 分类导航 */
.category-nav {
  display: flex;
  flex-wrap: wrap;
  background: #fff;
  padding: 16px 12px;
  margin-bottom: 8px;
}

.category-item {
  width: 20%;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 12px;
  cursor: pointer;
}

.category-icon {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff5f0;
  border-radius: 12px;
  font-size: 22px;
  margin-bottom: 6px;
}

.category-name {
  font-size: 12px;
  color: #666;
}

/* 推荐区域 */
.recommend-section {
  background: #f5f5f5;
  padding: 8px 0;
}

.section-header {
  background: #fff;
  padding: 12px;
  margin-bottom: 18px;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  text-align: center;
  position: relative;
}

.section-title::before,
.section-title::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 30px;
  height: 1px;
  background: #ddd;
}

.section-title::before {
  left: calc(50% - 70px);
}

.section-title::after {
  right: calc(50% - 70px);
}

/* 瀑布流商品 */
.waterfall-container {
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
  font-size: 13px;
  color: #333;
  line-height: 1.4;
  height: 36px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  margin: 0 0 6px;
}

.product-tags {
  display: flex;
  gap: 4px;
  margin-bottom: 6px;
}

.tag {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  color: #fff;
}

.tag-new {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.tag-hot {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.tag-sale {
  background: linear-gradient(135deg, #ff6b6b 0%, #ff4757 100%);
}

.tag-good {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.tag-default {
  background: #ddd;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-size: 16px;
  font-weight: 700;
  color: #ff5000;
}

.price::before {
  content: '¥';
  font-size: 12px;
}

.sales {
  font-size: 11px;
  color: #999;
}

/* 加载更多 */
.load-more,
.no-more {
  text-align: center;
  padding: 16px;
  font-size: 13px;
  color: #999;
}

.load-more:active {
  opacity: 0.7;
}
</style>
