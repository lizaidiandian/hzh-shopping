<template>
  <div class="favorites-page">
    <div class="container">
      <!-- 页面标题 -->
      <el-card class="header-card">
        <el-button class="back-btn" @click="router.back()">
          <span class="back-icon">←</span> 返回
        </el-button>
        <div class="header-content">
          <div class="title-section">
            <h1>我的收藏</h1>
            <p class="subtitle">{{ favoriteProducts.length }} 件商品</p>
          </div>
          <el-button v-if="favoriteProducts.length > 0" type="danger" @click="handleClearAll" plain>
            清空收藏
          </el-button>
        </div>
      </el-card>

      <!-- 收藏商品列表 -->
      <div v-if="favoriteProducts.length > 0">
        <el-row :gutter="20" class="products">
          <el-col :xs="12" :sm="8" :md="6" :lg="6" v-for="product in favoriteProducts" :key="product.id">
            <el-card class="product-card">
              <div class="product-image-wrapper" @click="goToProductDetail(product)">
                <img :src="product.image" :alt="product.name" />
                <div class="image-overlay">
                  <el-button type="primary" size="small" @click.stop="handleAddToCart(product)">
                    加入购物车
                  </el-button>
                </div>
              </div>
              <div class="product-info" @click="goToProductDetail(product)">
                <h3>{{ product.name }}</h3>
                <p class="desc">{{ product.description }}</p>
                <div class="info-row">
                  <span class="price">¥{{ product.price }}</span>
                  <span class="stock">库存: {{ product.stock }}</span>
                </div>
              </div>
              <div class="card-actions">
                <el-button
                  type="danger"
                  size="small"
                  @click="handleRemoveFavorite(product)"
                  plain
                >
                  取消收藏
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 空状态 -->
      <el-card v-else class="empty-card">
        <el-empty description="暂无收藏商品">
          <el-button type="primary" @click="router.push('/products')">
            去逛逛
          </el-button>
        </el-empty>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProductStore } from '@/stores/product'
import { useFavoritesStore } from '@/stores/favorites'
import { useCartStore } from '@/stores/cart'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const productStore = useProductStore()
const favoritesStore = useFavoritesStore()
const cartStore = useCartStore()

// 收藏的商品列表
const favoriteProducts = ref([])

// 加载收藏商品
onMounted(() => {
  loadFavoriteProducts()
})

// 监听收藏变化，重新加载
favoritesStore.$onAction(({ name }) => {
  if (name === 'addFavorite' || name === 'removeFavorite' || name === 'toggleFavorite') {
    loadFavoriteProducts()
  }
})

const loadFavoriteProducts = () => {
  const products = favoritesStore.favoriteIds.map(id => productStore.getProductById(id)).filter(p => p)
  favoriteProducts.value = products
}

// 跳转到商品详情
const goToProductDetail = (product) => {
  router.push(`/product/${product.id}`)
}

// 添加到购物车
const handleAddToCart = (product) => {
  cartStore.addToCart(product)
  ElMessage.success('已加入购物车')
}

// 取消收藏
const handleRemoveFavorite = async (product) => {
  try {
    await ElMessageBox.confirm(
      `确定要取消收藏 "${product.name}" 吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    favoritesStore.removeFavorite(product.id)
    ElMessage.success('已取消收藏')
  } catch {
    // 用户取消
  }
}

// 清空所有收藏
const handleClearAll = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要清空所有收藏吗？共 ${favoriteProducts.value.length} 件商品`,
      '清空收藏',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    favoritesStore.clearFavorites()
    favoriteProducts.value = []
    ElMessage.success('已清空收藏')
  } catch {
    // 用户取消
  }
}
</script>

<style scoped>
.favorites-page {
  min-height: calc(100vh - 120px);
  padding: 40px 0;
  background: #f5f7fa;
}

.container {
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
}

.header-card {
  margin-bottom: 30px;
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.header-card .el-card__body) {
  padding: 24px 30px;
}

.back-btn {
  padding: 8px 16px;
  font-size: 14px;
  border: 2px solid #667eea;
  color: #667eea;
  background: #fff;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 16px;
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

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  text-align: center;
}

.title-section {
  flex: 1;
}

.title-section h1 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  margin: 0;
  font-size: 14px;
  color: #909399;
}

.products {
  margin-bottom: 30px;
}

.product-card {
  margin-bottom: 20px;
  border-radius: 16px;
  border: none;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
}

:deep(.product-card .el-card__body) {
  padding: 0;
}

.product-image-wrapper {
  position: relative;
  cursor: pointer;
  overflow: hidden;
}

.product-image-wrapper img {
  width: 100%;
  height: 220px;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.product-image-wrapper:hover img {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.product-image-wrapper:hover .image-overlay {
  opacity: 1;
}

.product-info {
  padding: 16px;
  cursor: pointer;
}

.product-info h3 {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.desc {
  color: #909399;
  font-size: 13px;
  margin: 0 0 12px;
  height: 40px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.5;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  color: #ff4757;
  font-size: 20px;
  font-weight: 700;
}

.stock {
  color: #67c23a;
  font-size: 13px;
}

.card-actions {
  padding: 12px 16px;
  border-top: 1px solid #f5f7fa;
  display: flex;
  justify-content: flex-end;
}

.card-actions :deep(.el-button) {
  border-radius: 8px;
}

.empty-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

:deep(.empty-card .el-card__body) {
  padding: 60px 20px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .favorites-page {
    padding: 20px 0;
  }

  .container {
    padding: 0 12px;
  }

  .title-section h1 {
    font-size: 24px;
  }

  .product-image-wrapper img {
    height: 180px;
  }

  .product-info h3 {
    font-size: 14px;
  }

  .desc {
    font-size: 12px;
    height: 36px;
  }

  .price {
    font-size: 18px;
  }

  .card-actions {
    padding: 10px 12px;
  }
}

@media (max-width: 480px) {
  .product-image-wrapper img {
    height: 150px;
  }

  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
