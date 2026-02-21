<template>
  <div class="address-manage-page">
    <div class="container">
      <div class="action-row">
        <button class="back-btn" @click="router.back()">
          <span class="back-icon">←</span> 返回
        </button>
        <button class="add-btn" @click="router.push('/address/add')">
          + 添加新地址
        </button>
      </div>
      <h1>收货地址管理</h1>

      <div class="content-wrapper">
        <!-- 地址列表 -->
        <div class="address-list-section">
          <div v-if="addressStore.addresses.length === 0" class="empty-state">
            <div class="empty-icon">📦</div>
            <p>暂无收货地址</p>
          </div>

          <div v-else class="address-list">
            <div v-for="address in addressStore.addresses" :key="address.id" class="address-item"
              :class="{ 'default': address.isDefault }">
              <div class="address-info">
                <div class="address-header">
                  <span class="name">{{ address.name }}</span>
                  <span class="phone">{{ address.phone }}</span>
                  <span v-if="address.isDefault" class="default-badge">默认</span>
                </div>
                <div class="address-detail">
                  <p class="detail-text">
                    {{ getProvinceDisplayName(address.province) }} {{ address.city }} {{ address.detail }}
                  </p>
                </div>
              </div>
              <div class="address-actions">
                <button @click="setDefault(address.id)" class="btn-text" v-if="!address.isDefault">
                  设为默认
                </button>
                <button @click="editAddress(address)" class="btn-text">编辑</button>
                <button @click="deleteAddress(address.id)" class="btn-text btn-danger">删除</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧：表单 -->
        <div v-if="showForm" class="form-section">
          <div class="form-card">
            <div class="form-header">
              <h2>{{ isEditMode ? '编辑地址' : '添加新地址' }}</h2>
              <button class="close-btn" @click="showForm = false">×</button>
            </div>

            <AddressForm :address="currentAddress" @submit="handleSubmit" @cancel="handleCancelEdit" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAddressStore } from '@/stores/address'
import AddressForm from '@/components/AddressForm.vue'

const router = useRouter()

const addressStore = useAddressStore()

// 是否显示表单
const showForm = ref(false)
// 当前编辑的地址
const currentAddress = ref(null)

// 是否是编辑模式
const isEditMode = computed(() => !!currentAddress.value?.id)

// 加载数据
onMounted(() => {
  addressStore.loadFromLocalStorage()
})

// 获取省份显示名称
function getProvinceDisplayName(provinceCode) {
  const province = addressStore.provinces.find(p => p.code === provinceCode)
  return province ? province.name : provinceCode
}

// 添加新地址
function handleAdd() {
  currentAddress.value = null
  showForm.value = true
}

// 编辑地址
function editAddress(address) {
  currentAddress.value = { ...address }
  showForm.value = true
}

// 删除地址
function deleteAddress(id) {
  const address = addressStore.addresses.find(a => a.id === id)
  if (!address) return

  // 使用自定义确认对话框
  if (confirm(`确定要删除 ${address.name} 的地址吗？`)) {
    const success = addressStore.deleteAddress(id)
    if (success) {
      // 如果删除的是当前编辑的地址，关闭表单
      if (currentAddress.value?.id === id) {
        showForm.value = false
        currentAddress.value = null
      }
      alert('地址删除成功')
    } else {
      alert('删除失败')
    }
  }
}

// 设置默认地址
function setDefault(id) {
  const success = addressStore.setDefaultAddress(id)
  if (success) {
    alert('已设为默认地址')
  } else {
    alert('设置失败')
  }
}

// 提交表单
function handleSubmit(addressData) {
  console.log('🔍 收到表单提交数据:', addressData)
  console.log('🔍 当前地址列表:', addressStore.addresses)

  if (isEditMode.value) {
    // 编辑模式
    const result = addressStore.updateAddress(currentAddress.value.id, addressData)
    console.log('🔍 更新地址结果:', result)
    if (result) {
      alert('地址修改成功')
      showForm.value = false
      currentAddress.value = null
    } else {
      alert('修改失败')
    }
  } else {
    // 添加模式
    console.log('🔍 准备添加地址')
    const newAddress = addressStore.addAddress(addressData)
    console.log('🔍 添加地址结果:', newAddress)
    console.log('🔍 添加后地址列表:', addressStore.addresses)
    console.log('🔍 localStorage 内容:', localStorage.getItem('addresses'))

    if (newAddress) {
      alert('地址添加成功')
      showForm.value = false
      currentAddress.value = null
    } else {
      alert('添加失败')
    }
  }
}

// 取消编辑
function handleCancelEdit() {
  showForm.value = false
  currentAddress.value = null
}
</script>

<style scoped>
.address-manage-page {
  min-height: calc(100vh - 120px);
  padding: 40px 20px;
  background: #f5f7fa;
}

.container {
  width: 100%;
  margin: 0 auto;
}

.action-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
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

.container > h1 {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 30px 0;
  text-align: center;
}

.add-btn {
  padding: 10px 24px;
  background: #409eff;
  color: #fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s;
}

.add-btn:hover {
  background: #66b1ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.content-wrapper {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

/* 左侧地址列表 */
.address-list-section {
  display: block;
  width: 100%;
  margin: 0 auto;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: #fff;
  border-radius: 12px;
  border: 2px dashed #e4e7ed;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state p {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.btn-text {
  padding: 8px 20px;
  background: none;
  border: 1px solid #409eff;
  color: #409eff;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s;
}

.btn-text:hover {
  background: #ecf5ff;
}

/* 地址列表 */
.address-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.address-item {
  background: #fff;
  border: 2px solid #e4e7ed;
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s;
  cursor: pointer;
}

.address-item.default {
  border-color: #67c23a;
  background: #f0f9ff;
}

.address-item:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.address-info {
  margin-bottom: 16px;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.phone {
  font-size: 14px;
  color: #606266;
}

.default-badge {
  padding: 4px 8px;
  background: #67c23a;
  color: #fff;
  border-radius: 4px;
  font-size: 12px;
}

.address-detail {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
}

.detail-text {
  margin: 0;
}

.address-actions {
  display: flex;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #e4e7ed;
}

.address-actions .btn-text {
  padding: 6px 16px;
  border: none;
  color: #409eff;
  background: none;
  border-radius: 4px;
}

.address-actions .btn-text:hover {
  background: #ecf5ff;
}

.address-actions .btn-danger {
  color: #f56c6c;
}

.address-actions .btn-danger:hover {
  background: #fef0f0;
}

/* 右侧表单 */
.form-section {
  flex: 0 0 400px;
}

.form-card {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 16px;
  padding: 30px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 20px;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.form-header h2 {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: #f5f7fa;
  border-radius: 50%;
  font-size: 20px;
  color: #909399;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.close-btn:hover {
  background: #e4e7ed;
  color: #606266;
}

/* 响应式 */
@media (max-width: 768px) {
  .content-wrapper {
    flex-direction: column;
  }

  .form-section {
    flex: 1;
    width: 100%;
  }

  .form-card {
    position: static;
  }
}
</style>
