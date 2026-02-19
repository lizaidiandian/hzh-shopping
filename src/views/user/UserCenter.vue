<template>
  <div class="user-center">
    <div class="container">
      <el-card>
        <div class="user-header">
          <el-avatar :size="100" :src="userStore.userInfo?.avatar" />
          <h2>{{ userStore.userInfo?.username }}</h2>
          <p>{{ userStore.userInfo?.email }}</p>
        </div>

        <el-divider />

        <el-menu default-active="1" class="user-menu">
          <el-menu-item index="1" @click="geToOrderList">
            <span>我的订单</span>
          </el-menu-item>
          <el-menu-item index="2" @click="goToAddressManage">
            <span>收货地址</span>
          </el-menu-item>
          <el-menu-item index="3">
            <span>账号设置</span>
          </el-menu-item>
        </el-menu>

        <div class="content">
          <el-empty description="暂无订单" />
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'  // useRouter：使用路由器
import { useUserStore } from '@/stores/user'  // useUserStore：使用用户状态管理

const router = useRouter()  // router：路由器实例
const userStore = useUserStore()  // userStore：用户状态管理实例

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
  min-width: 1200px;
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  margin: -40px -40px 30px;
  border-radius: 16px 16px 0 0;
  color: #fff;
}

.user-header :deep(.el-avatar) {
  border: 4px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
}

.content {
  padding: 20px 0;
  min-height: 300px;
}

:deep(.el-empty) {
  padding: 60px 0;
}
</style>
