<template>
  <!-- 桌面端用户中心 -->
  <div v-if="!mobileStore.isMobile" class="user-center">
    <div class="container">
      <el-card>
        <div class="user-header">
          <div class="avatar-wrapper" @click="showAvatarPicker = true" title="点击更换头像">
            <el-avatar :size="100">{{ userAvatar }}</el-avatar>
            <div class="avatar-edit-hint">点击更换</div>
          </div>
          <h2>{{ userStore.userInfo?.username }}</h2>
          <p>{{ userStore.userInfo?.email }}</p>
        </div>

        <!-- 头像选择弹窗 -->
        <el-dialog v-model="showAvatarPicker" title="选择头像" width="500px" :close-on-click-modal="false">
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

        <el-divider />

        <el-menu default-active="0" class="user-menu">
          <el-menu-item index="1" @click="geToOrderList">
            <span>我的订单</span>
          </el-menu-item>
          <el-menu-item index="2" @click="goToAddressManage">
            <span>收货地址</span>
          </el-menu-item>
          <el-menu-item index="3" @click="showAvatarPicker = true">
            <span>账号设置</span>
          </el-menu-item>
        </el-menu>

        <div class="content">
          <!-- <el-empty description="暂无订单" /> -->
        </div>
      </el-card>
    </div>
  </div>

  <!-- 移动端淘宝风格用户中心 -->
  <MobileUserCenter v-else />
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'  // useRouter：使用路由器
import { useUserStore } from '@/stores/user'  // useUserStore：使用用户状态管理
import { useMobileStore } from '@/stores/mobile'
import { ElMessage } from 'element-plus'
import MobileUserCenter from './MobileUserCenter.vue'

const router = useRouter()  // router：路由器实例
const userStore = useUserStore()  // userStore：用户状态管理实例
const mobileStore = useMobileStore()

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

const goToAddressManage = () => {
  router.push('/address')  // 路由跳转到地址管理页
}
const geToOrderList = () => {
  router.push('/order')  // 路由跳转到订单列表页
}

</script>

<style scoped>
.user-center {
  min-height: calc(100vh - 120px);
  padding: 40px 0;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%);
}

.container {
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
}

:deep(.el-card) {
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

:deep(.el-card__body) {
  padding: 40px;
}

.user-header {
  text-align: center;
  padding: 30px 0;
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
  margin: -40px -40px 30px;
  border-radius: 16px 16px 0 0;
  color: #fff;
}

.avatar-wrapper {
  position: relative;
  display: inline-block;
  cursor: pointer;
  transition: transform 0.3s;
}

.avatar-wrapper:hover {
  transform: scale(1.05);
}

.avatar-wrapper:hover .avatar-edit-hint {
  opacity: 1;
}

.user-header :deep(.el-avatar) {
  border: 4px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  font-size: 48px;
  background: rgba(255, 255, 255, 0.2);
}

.avatar-edit-hint {
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  opacity: 0;
  transition: opacity 0.3s;
  white-space: nowrap;
}

.user-header h2 {
  margin: 20px 0 8px;
  font-size: 28px;
  font-weight: 700;
  color: #fff;
}

.user-header p {
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  font-size: 14px;
}

:deep(.el-divider) {
  margin: 20px 0;
  border-color: #e4e7ed;
}

.user-menu {
  border-right: none;
}

:deep(.el-menu-item) {
  border-radius: 8px;
  margin: 4px 0;
  transition: all 0.3s;
}

:deep(.el-menu-item:hover) {
  background: #ecf5ff;
  color: #409eff;
}

:deep(.el-menu-item.is-active) {
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
  color: #fff;
}

.content {
  padding: 20px 0;
  min-height: 300px;
}

:deep(.el-empty) {
  padding: 60px 0;
}

/* 头像选择网格 */
.avatar-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  padding: 16px 0;
}

.avatar-option {
  font-size: 42px;
  text-align: center;
  padding: 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  background: #f5f7fa;
  border: 2px solid transparent;
}

.avatar-option:hover {
  background: #ecf5ff;
  transform: scale(1.15);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
}

.avatar-option.active {
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
  border-color: #409eff;
  transform: scale(1.15);
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.4);
}

/* 移动端适配 */
@media (max-width: 768px) {
  .user-center {
    padding: 20px 0;
  }

  .container {
    padding: 0 12px;
  }

  :deep(.el-card__body) {
    padding: 20px;
  }

  .user-header {
    margin: -20px -20px 20px;
    padding: 20px 0;
  }

  .user-header h2 {
    font-size: 22px;
  }

  .user-header :deep(.el-avatar) {
    width: 80px !important;
    height: 80px !important;
  }
}
</style>
