<template>
  <form @submit.prevent="handleSubmit" class="address-form">
    <div class="form-group">
      <label>收货人 <span class="required">*</span></label>
      <input
        type="text"
        v-model="formData.name"
        placeholder="请输入收货人姓名"
        maxlength="20"
      />
      <span v-if="errors.name" class="error-text">{{ errors.name }}</span>
    </div>

    <div class="form-group">
      <label>联系电话 <span class="required">*</span></label>
      <input
        type="tel"
        v-model="formData.phone"
        placeholder="请输入手机号"
        maxlength="11"
      />
      <span v-if="errors.phone" class="error-text">{{ errors.phone }}</span>
    </div>

    <div class="form-group">
      <label>所在地区 <span class="required">*</span></label>
      <div class="select-group">
        <select
          v-model="formData.province"
          @change="handleProvinceChange"
          :class="{ 'error': errors.province }"
        >
          <option value="">请选择省/市</option>
          <option
            v-for="province in addressStore.provinces"
            :key="province.code"
            :value="province.code"
          >
            {{ province.name }}
          </option>
        </select>

        <select
          v-model="formData.city"
          :disabled="!cities.length"
          :class="{ 'error': errors.city }"
        >
          <option value="">请选择区/县</option>
          <option
            v-for="city in cities"
            :key="city"
            :value="city"
          >
            {{ city }}
          </option>
        </select>
      </div>
      <span v-if="errors.province || errors.city" class="error-text">{{ errors.province || errors.city }}</span>
    </div>

    <div class="form-group">
      <label>详细地址 <span class="required">*</span></label>
      <textarea
        v-model="formData.detail"
        placeholder="街道、楼牌号等详细信息"
        rows="3"
        maxlength="200"
      ></textarea>
      <span v-if="errors.detail" class="error-text">{{ errors.detail }}</span>
      <span class="char-count">{{ (formData.detail || '').length }}/200</span>
    </div>

    <div class="form-group checkbox-group">
      <label class="checkbox-label">
        <input type="checkbox" v-model="formData.isDefault" />
        <span class="checkbox-text">设为默认地址</span>
        <span class="checkbox-custom"></span>
      </label>
    </div>

    <div class="form-actions">
      <button type="button" class="btn-secondary" @click="handleCancel">取消</button>
      <button type="submit" class="btn-primary" :disabled="isSubmitting">
        {{ isSubmitting ? '保存中...' : '保存' }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { useAddressStore } from '@/stores/address'

const props = defineProps({
  address: {
    type: Object,
    default: () => null
  }
})

const emit = defineEmits(['submit', 'cancel'])

const addressStore = useAddressStore()

// 表单数据
const formData = ref({
  name: '',
  phone: '',
  province: '',
  city: '',
  detail: '',
  isDefault: false
})

// 错误信息
const errors = ref({
  name: '',
  phone: '',
  province: '',
  city: '',
  detail: ''
})

// 提交状态
const isSubmitting = ref(false)

// 可选的城市列表
const cities = ref([])

// 是否是编辑模式
const isEdit = computed(() => !!props.address?.id)

// 初始化表单数据
function initFormData() {
  if (props.address) {
    formData.value = {
      name: props.address.name || '',
      phone: props.address.phone || '',
      province: props.address.province || '',
      city: props.address.city || '',
      detail: props.address.detail || '',
      isDefault: props.address.isDefault || false
    }

    // 如果有省份，加载对应的城市
    if (props.address.province) {
      const cityList = addressStore.getCitiesByProvince(props.address.province)
      if (cityList && cityList.length > 0) {
        cities.value = cityList
      }
    }
  } else {
    // 重置为空表单
    formData.value = {
      name: '',
      phone: '',
      province: '',
      city: '',
      detail: '',
      isDefault: false
    }
    cities.value = []
  }

  // 清空错误信息
  errors.value = {
    name: '',
    phone: '',
    province: '',
    city: '',
    detail: ''
  }
}

// 监听 props 变化
watch(() => props.address, () => {
  initFormData()
}, { immediate: true })

// 省份变化时更新城市列表
function handleProvinceChange() {
  formData.value.city = ''
  cities.value = []
  const cityList = addressStore.getCitiesByProvince(formData.value.province)
  if (cityList && cityList.length > 0) {
    cities.value = cityList
  }
}

// 验证表单
function validateForm() {
  let isValid = true

  // 清空之前的错误
  errors.value = {
    name: '',
    phone: '',
    province: '',
    city: '',
    detail: ''
  }

  // 验证收货人
  if (!formData.value.name || !formData.value.name.trim()) {
    errors.value.name = '请输入收货人姓名'
    isValid = false
  } else if (formData.value.name.length < 2) {
    errors.value.name = '收货人姓名至少2个字符'
    isValid = false
  }

  // 验证手机号
  if (!formData.value.phone || !formData.value.phone.trim()) {
    errors.value.phone = '请输入手机号'
    isValid = false
  } else if (!/^1[3-9]\d{9}$/.test(formData.value.phone)) {
    errors.value.phone = '请输入正确的手机号'
    isValid = false
  }

  // 验证省份
  if (!formData.value.province) {
    errors.value.province = '请选择省份'
    isValid = false
  }

  // 验证城市
  if (!formData.value.city) {
    errors.value.city = '请选择城市'
    isValid = false
  }

  // 验证详细地址
  if (!formData.value.detail || !formData.value.detail.trim()) {
    errors.value.detail = '请输入详细地址'
    isValid = false
  } else if (formData.value.detail.length < 5) {
    errors.value.detail = '详细地址至少5个字符'
    isValid = false
  }

  return isValid
}

// 提交表单
function handleSubmit() {
  console.log('🔍 表单 handleSubmit 被调用')
  console.log('🔍 表单数据:', formData.value)

  // 清空之前的错误
  errors.value = {
    name: '',
    phone: '',
    province: '',
    city: '',
    detail: ''
  }

  // 验证表单
  console.log('🔍 开始验证表单')
  const isValid = validateForm()
  console.log('🔍 表单验证结果:', isValid)
  console.log('🔍 验证错误:', errors.value)

  if (!isValid) {
    return
  }

  // 防止重复提交
  if (isSubmitting.value) {
    return
  }

  isSubmitting.value = true

  // 获取省份名称
  const provinceName = addressStore.getProvinceName(formData.value.province)

  // 构造要提交的数据
  const submitData = {
    name: formData.value.name.trim(),
    phone: formData.value.phone.trim(),
    province: formData.value.province,
    provinceName: provinceName,
    city: formData.value.city,
    detail: formData.value.detail.trim(),
    isDefault: formData.value.isDefault
  }

  console.log('🔍 准备提交的数据:', submitData)

  // 延迟一点提交，让用户看到按钮状态变化
  setTimeout(() => {
    console.log('🔍 触发 submit 事件')
    emit('submit', submitData)
    isSubmitting.value = false
  }, 300)
}

// 取消
function handleCancel() {
  emit('cancel')
}

onMounted(() => {
  initFormData()
})
</script>

<style scoped>
.address-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.required {
  color: #f56c6c;
  margin-left: 2px;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 16px;
  font-size: 14px;
  color: #606266;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  outline: none;
  transition: all 0.3s;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.1);
}

.form-group input.error,
.form-group select.error {
  border-color: #f56c6c;
}

.form-group select:disabled {
  background: #f5f7fa;
  cursor: not-allowed;
  color: #c0c4cc;
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.error-text {
  font-size: 12px;
  color: #f56c6c;
  margin-top: -4px;
}

.char-count {
  font-size: 12px;
  color: #909399;
  text-align: right;
  margin-top: -4px;
}

.select-group {
  display: flex;
  gap: 12px;
}

.select-group select {
  flex: 1;
}

.checkbox-group {
  margin-top: 8px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  position: relative;
  padding-left: 24px;
}

.checkbox-label input[type="checkbox"] {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.checkbox-custom {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  height: 18px;
  width: 18px;
  background: #fff;
  border: 2px solid #dcdfe6;
  border-radius: 4px;
  transition: all 0.3s;
}

.checkbox-label input:checked ~ .checkbox-custom {
  background: #409eff;
  border-color: #409eff;
}

.checkbox-label input:checked ~ .checkbox-custom::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 1px;
  width: 4px;
  height: 9px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.checkbox-label:hover .checkbox-custom {
  border-color: #409eff;
}

.checkbox-text {
  font-size: 14px;
  color: #606266;
  margin-left: 8px;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.btn-secondary {
  padding: 10px 24px;
  font-size: 14px;
  color: #606266;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  flex: 1;
}

.btn-secondary:hover {
  color: #409eff;
  border-color: #409eff;
  background: #ecf5ff;
}

.btn-primary {
  padding: 10px 24px;
  font-size: 14px;
  color: #fff;
  background: #409eff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s;
  flex: 1;
}

.btn-primary:hover:not(:disabled) {
  background: #66b1ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.btn-primary:disabled {
  background: #c0c4cc;
  cursor: not-allowed;
  transform: none;
}
</style>
