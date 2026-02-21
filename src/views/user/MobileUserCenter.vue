<template>
  <div class="taobao-user">
    <!-- 头部个人信息卡片 -->
    <div class="user-header">
      <div class="user-avatar" @click="showAvatarPicker = true">
        <div class="avatar-placeholder">
          <span class="avatar-icon">{{ userAvatar }}</span>
        </div>
        <span class="edit-hint">点击更换</span>
      </div>
      <div class="user-info">
        <h2 v-if="userStore.userInfo?.username">{{ userStore.userInfo.username }}</h2>
        <h2 v-else>点击登录</h2>
        <p class="user-level">普通会员</p>
      </div>
      <div class="user-actions">
        <div class="action-item">
          <span class="action-num">0</span>
          <span class="action-label">收藏</span>
        </div>
        <div class="action-item">
          <span class="action-num">{{ historyCount }}</span>
          <span class="action-label">足迹</span>
        </div>
        <div class="action-item">
          <span class="action-num">0</span>
          <span class="action-label">优惠券</span>
        </div>
        <div class="action-item">
          <span class="action-num">0</span>
          <span class="action-label">积分</span>
        </div>
      </div>
    </div>

    <!-- 头像选择弹窗 -->
    <el-dialog v-model="showAvatarPicker" title="选择头像" width="90%" :close-on-click-modal="false">
      <div class="avatar-grid">
        <div
          v-for="avatar in avatarOptions"
          :key="avatar"
          :class="['avatar-option', { active: userAvatar === avatar }]"
          @click="selectAvatar(avatar)"
        >
          {{ avatar }}
        </div>
      </div>
    </el-dialog>

    <!-- 订单区域 -->
    <div class="orders-section">
      <div class="section-header">
        <h3>我的订单</h3>
        <span class="view-all" @click="router.push('/order')">
          全部订单 <span class="arrow">›</span>
        </span>
      </div>
      <div class="order-tabs">
        <div class="order-tab" @click="goToOrders('pending_payment')">
          <span class="tab-icon">💳</span>
          <span class="tab-label">待付款</span>
        </div>
        <div class="order-tab" @click="goToOrders('shipped')">
          <span class="tab-icon">📦</span>
          <span class="tab-label">待收货</span>
        </div>
        <div class="order-tab" @click="goToOrders('completed')">
          <span class="tab-icon">✓</span>
          <span class="tab-label">已完成</span>
        </div>
        <div class="order-tab" @click="goToOrders('cancelled')">
          <span class="tab-icon">↺</span>
          <span class="tab-label">退款/售后</span>
        </div>
      </div>
    </div>

    <!-- 功能列表 -->
    <div class="features-section">
      <div class="feature-item" @click="router.push('/favorites')">
        <span class="feature-icon">❤️</span>
        <span class="feature-label">我的收藏</span>
        <span class="feature-arrow">›</span>
      </div>
      <div class="feature-item" @click="router.push('/history')">
        <span class="feature-icon">👣</span>
        <span class="feature-label">浏览足迹</span>
        <span class="feature-arrow">›</span>
      </div>
      <div class="feature-item" @click="router.push('/address')">
        <span class="feature-icon">📍</span>
        <span class="feature-label">收货地址</span>
        <span class="feature-arrow">›</span>
      </div>
      <div class="feature-item">
        <span class="feature-icon">💬</span>
        <span class="feature-label">联系客服</span>
        <span class="feature-arrow">›</span>
      </div>
      <div class="feature-item">
        <span class="feature-icon">⚙️</span>
        <span class="feature-label">设置</span>
        <span class="feature-arrow">›</span>
      </div>
    </div>

    <!-- 退出登录按钮 -->
    <div v-if="userStore.isLoggedIn()" class="logout-section">
      <button class="logout-btn" @click="handleLogout">
        退出登录
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useUserBehaviorStore } from '@/stores/userBehavior'
import { ElMessageBox, ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const behaviorStore = useUserBehaviorStore()

const historyCount = computed(() => behaviorStore.viewHistory.length)

// 头像相关
const showAvatarPicker = ref(false)
const userAvatar = ref(localStorage.getItem('userAvatar') || '👤')
const avatarOptions = ['👤', '👨', '👩', '👴', '👵', '👦', '👧', '🦊', '🐱', '🐶', '🐼', '🦁', '🐸', '🦄', '🐙', '🎃', '👻', '💀', '🤖', '🦸']

const selectAvatar = (avatar) => {
  userAvatar.value = avatar
  localStorage.setItem('userAvatar', avatar)
  showAvatarPicker.value = false
  ElMessage.success('头像已更换')
}

const goToOrders = (status) => {
  router.push(`/order?status=${status}`)
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    userStore.logout()
    router.push('/login')
  } catch {
    // 用户取消
  }
}
</script>

<style scoped>
.taobao-user {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 60px;
}

/* 头部卡片 */
.user-header {
  background: linear-gradient(135deg, #ff5000 0%, #ff6b00 100%);
  padding: 20px 16px;
  color: #fff;
}

.user-avatar {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 16px;
  cursor: pointer;
  transition: opacity 0.3s;
}

.user-avatar:active {
  opacity: 0.8;
}

.avatar-placeholder {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-icon {
  font-size: 30px;
}

.edit-hint {
  font-size: 12px;
  opacity: 0.8;
}

.user-info h2 {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 600;
}

.user-level {
  margin: 0;
  font-size: 12px;
  opacity: 0.9;
}

.user-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 12px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.action-num {
  font-size: 16px;
  font-weight: 600;
}

.action-label {
  font-size: 12px;
  opacity: 0.9;
}

/* 订单区域 */
.orders-section {
  background: #fff;
  margin: 8px 12px;
  border-radius: 12px;
  padding: 12px 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.view-all {
  font-size: 12px;
  color: #999;
  display: flex;
  align-items: center;
  gap: 2px;
}

.order-tabs {
  display: flex;
  justify-content: space-between;
}

.order-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 1;
  padding: 12px 0;
  cursor: pointer;
}

.tab-icon {
  font-size: 24px;
}

.tab-label {
  font-size: 12px;
  color: #666;
}

/* 功能列表 */
.features-section {
  background: #fff;
  margin: 8px 12px;
  border-radius: 12px;
  overflow: hidden;
}

.feature-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
}

.feature-item:last-child {
  border-bottom: none;
}

.feature-icon {
  font-size: 20px;
  margin-right: 12px;
}

.feature-label {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.feature-arrow {
  font-size: 18px;
  color: #ccc;
}

/* 退出登录 */
.logout-section {
  padding: 20px 12px;
}

.logout-btn {
  width: 100%;
  padding: 12px;
  background: #fff;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  color: #ff5000;
  cursor: pointer;
}

.logout-btn:active {
  background: #f5f5f5;
}

/* 头像选择 */
.avatar-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  padding: 12px 0;
}

.avatar-option {
  font-size: 36px;
  text-align: center;
  padding: 12px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  background: #f5f5f5;
  border: 2px solid transparent;
}

.avatar-option:hover {
  background: #fff5f0;
  transform: scale(1.1);
}

.avatar-option.active {
  background: linear-gradient(135deg, #ff5000 0%, #ff6b00 100%);
  border-color: #ff5000;
  transform: scale(1.1);
}
</style>
