<template>
  <div class="address-add-page">
    <div class="container">
      <button class="back-btn" @click="router.back()">
        <span class="back-icon">←</span> 返回
      </button>
      <h1>添加新地址</h1>

      <div class="form-card">
        <AddressForm @submit="handleSubmit" @cancel="handleCancel" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAddressStore } from '@/stores/address'
import AddressForm from '@/components/AddressForm.vue'

const router = useRouter()
const addressStore = useAddressStore()

// 提交表单
function handleSubmit(addressData) {
  console.log('收到表单数据:', addressData)

  // 调用 store 的 addAddress 方法
  const newAddress = addressStore.addAddress(addressData)

  if (newAddress) {
    alert('地址添加成功')
    // 返回地址管理页面
    router.push('/address')
  } else {
    alert('添加失败')
  }
}

// 取消
function handleCancel() {
  router.back()
}
</script>

<style scoped>
.address-add-page {
  min-height: calc(100vh - 120px);
  padding: 40px 20px;
  background: #f5f7fa;
}

.container {
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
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

h1 {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 30px;
  text-align: center;
}

.form-card {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}
</style>
