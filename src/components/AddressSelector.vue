<template>
  <div class="address-selector">
    <!-- 省选择 -->
    <select v-model="localProvince" @change="handleProvinceChange" class="select-input">
      <option value="">请选择省</option>
      <option
        v-for="province in addressStore.provinces"
        :key="province.code"
        :value="province.code"
      >
        {{ province.name }}
      </option>
    </select>

    <!-- 市选择 -->
    <select
      v-model="localCity"
      @change="handleCityChange"
      :disabled="!cities.length"
      class="select-input"
    >
      <option value="">请选择市/区</option>
      <option
        v-for="city in cities"
        :key="city"
        :value="city"
      >
        {{ city }}
      </option>
    </select>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAddressStore } from '@/stores/address'

const props = defineProps({
  address: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['confirm'])

const addressStore = useAddressStore()

// 本地数据
const localProvince = ref(props.address?.province || '11')
const localCity = ref(props.address?.city || '')

// 可选城市列表
const cities = ref([])

// 监听省变化
onMounted(() => {
  const cityList = addressStore.getCitiesByProvince(localProvince.value)
  if (cityList) {
    cities.value = cityList
  } else {
    cities.value = []
  }
})

// 省变化
function handleProvinceChange() {
  localCity.value = ''
  cities.value = []
  const cityList = addressStore.getCitiesByProvince(localProvince.value)
  if (cityList) {
    cities.value = cityList
  }
}

// 市变化
function handleCityChange() {
  emit('confirm', {
    province: addressStore.provinces.find(p => p.code === localProvince.value)?.name || '',
    city: localCity.value || ''
  })
}
</script>

<style scoped>
.address-selector {
  display: flex;
  gap: 12px;
}

.select-input {
  flex: 1;
  padding: 10px 14px;
  font-size: 14px;
  color: #606266;
  background: #fff;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  cursor: pointer;
  outline: none;
}

.select-input:focus {
  border-color: #409eff;
}

.select-input:disabled {
  background: #f5f7fa;
  cursor: not-allowed;
}
</style>
