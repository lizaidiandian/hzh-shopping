import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAddressStore = defineStore('address', () => {
  // 状态
  const addresses = ref([])
  const defaultAddressId = ref(null)

  // 省份数据
  const provinces = ref([
    { code: '11', name: '北京市' },
    { code: '12', name: '天津市' },
    { code: '13', name: '河北省' },
    { code: '14', name: '山西省' },
    { code: '15', name: '内蒙古自治区' },
    { code: '21', name: '辽宁省' },
    { code: '22', name: '吉林省' },
    { code: '23', name: '黑龙江省' },
    { code: '31', name: '上海市' },
    { code: '32', name: '江苏省' },
    { code: '33', name: '浙江省' },
    { code: '34', name: '安徽省' },
    { code: '35', name: '福建省' },
    { code: '36', name: '江西省' },
    { code: '37', name: '山东省' },
    { code: '41', name: '河南省' },
    { code: '42', name: '湖北省' },
    { code: '43', name: '湖南省' },
    { code: '44', name: '广东省' },
    { code: '45', name: '广西壮族自治区' },
    { code: '46', name: '海南省' },
    { code: '50', name: '重庆市' },
    { code: '51', name: '四川省' },
    { code: '52', name: '贵州省' },
    { code: '53', name: '云南省' },
    { code: '54', name: '西藏自治区' },
    { code: '61', name: '陕西省' },
    { code: '62', name: '甘肃省' },
    { code: '63', name: '青海省' },
    { code: '64', name: '宁夏回族自治区' },
    { code: '65', name: '新疆维吾尔自治区' }
  ])

  // 市区数据
  const getCitiesByProvince = (provinceCode) => {
    const cityMap = {
      '11': ['东城区', '西城区', '朝阳区', '丰台区', '石景山区', '海淀区', '门头沟区', '房山区', '通州区', '顺义区', '昌平区', '大兴区', '怀柔区', '平谷区', '密云区', '延庆区'],
      '12': ['和平区', '河东区', '河西区', '南开区', '河北区', '红桥区', '东丽区', '西青区', '津南区', '北辰区', '武清区', '宝坻区', '滨海新区', '宁河区', '静海区', '蓟州区'],
      '13': ['石家庄市', '唐山市', '秦皇岛市', '邯郸市', '邢台市', '保定市', '张家口市', '承德市', '沧州市', '廊坊市', '衡水市'],
      '14': ['太原市', '大同市', '阳泉市', '长治市', '晋城市', '朔州市', '晋中市', '运城市', '忻州市', '临汾市', '吕梁市'],
      '15': ['呼和浩特市', '包头市', '乌海市', '赤峰市', '通辽市', '鄂尔多斯市', '呼伦贝尔市', '巴彦淖尔市', '乌兰察布市', '兴安盟', '锡林郭勒盟', '阿拉善盟'],
      '21': ['沈阳市', '大连市', '鞍山市', '抚顺市', '本溪市', '丹东市', '锦州市', '营口市', '阜新市', '辽阳市', '盘锦市', '铁岭市', '朝阳市', '葫芦岛市'],
      '22': ['长春市', '吉林市', '四平市', '辽源市', '通化市', '白山市', '松原市', '白城市', '延边朝鲜族自治州'],
      '23': ['哈尔滨市', '齐齐哈尔市', '鸡西市', '鹤岗市', '双鸭山市', '大庆市', '伊春市', '佳木斯市', '七台河市', '牡丹江市', '黑河市', '绥化市', '大兴安岭地区'],
      '31': ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区', '嘉定区', '浦东新区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区'],
      '32': ['南京市', '无锡市', '徐州市', '常州市', '苏州市', '南通市', '连云港市', '淮安市', '盐城市', '扬州市', '镇江市', '泰州市', '宿迁市'],
      '33': ['杭州市', '宁波市', '温州市', '嘉兴市', '湖州市', '绍兴市', '金华市', '衢州市', '舟山市', '台州市', '丽水市'],
      '34': ['合肥市', '芜湖市', '蚌埠市', '淮南市', '马鞍山市', '淮北市', '铜陵市', '安庆市', '黄山市', '滁州市', '阜阳市', '宿州市', '六安市', '亳州市', '池州市', '宣城市'],
      '35': ['福州市', '厦门市', '莆田市', '三明市', '泉州市', '漳州市', '南平市', '龙岩市', '宁德市'],
      '36': ['南昌市', '景德镇市', '萍乡市', '九江市', '新余市', '鹰潭市', '赣州市', '吉安市', '宜春市', '抚州市', '上饶市'],
      '37': ['济南市', '青岛市', '淄博市', '枣庄市', '东营市', '烟台市', '潍坊市', '济宁市', '泰安市', '威海市', '日照市', '临沂市', '德州市', '聊城市', '滨州市', '菏泽市'],
      '41': ['郑州市', '开封市', '洛阳市', '平顶山市', '安阳市', '鹤壁市', '新乡市', '焦作市', '濮阳市', '许昌市', '漯河市', '三门峡市', '南阳市', '商丘市', '信阳市', '周口市', '驻马店市', '济源市'],
      '42': ['武汉市', '黄石市', '十堰市', '宜昌市', '襄阳市', '鄂州市', '荆门市', '孝感市', '荆州市', '黄冈市', '咸宁市', '随州市', '恩施土家族苗族自治州'],
      '43': ['长沙市', '株洲市', '湘潭市', '衡阳市', '邵阳市', '岳阳市', '常德市', '张家界市', '益阳市', '郴州市', '永州市', '怀化市', '娄底市', '湘西土家族苗族自治州'],
      '44': ['广州市', '韶关市', '深圳市', '珠海市', '汕头市', '佛山市', '江门市', '湛江市', '茂名市', '肇庆市', '惠州市', '梅州市', '汕尾市', '河源市', '阳江市', '清远市', '东莞市', '中山市', '潮州市', '揭阳市', '云浮市'],
      '45': ['南宁市', '柳州市', '桂林市', '梧州市', '北海市', '防城港市', '钦州市', '贵港市', '玉林市', '百色市', '贺州市', '河池市', '来宾市', '崇左市'],
      '46': ['海口市', '三亚市', '三沙市', '儋州市', '省直辖县级行政区'],
      '50': ['万州区', '涪陵区', '渝中区', '大渡口区', '江北区', '沙坪坝区', '九龙坡区', '南岸区', '北碚区', '綦江区', '大足区', '渝北区', '巴南区', '黔江区', '长寿区', '江津区', '合川区', '永川区', '南川区', '璧山区', '铜梁区', '潼南区', '荣昌区', '开州区', '梁平区', '武隆区'],
      '51': ['成都市', '自贡市', '攀枝花市', '泸州市', '德阳市', '绵阳市', '广元市', '遂宁市', '内江市', '乐山市', '南充市', '眉山市', '宜宾市', '广安市', '达州市', '雅安市', '巴中市', '资阳市', '阿坝藏族羌族自治州', '甘孜藏族自治州', '凉山彝族自治州'],
      '52': ['贵阳市', '六盘水市', '遵义市', '安顺市', '毕节市', '铜仁市', '黔西南布依族苗族自治州', '黔东南苗族侗族自治州', '黔南布依族苗族自治州'],
      '53': ['昆明市', '曲靖市', '玉溪市', '保山市', '昭通市', '丽江市', '普洱市', '临沧市', '楚雄彝族自治州', '红河哈尼族彝族自治州', '文山壮族苗族自治州', '西双版纳傣族自治州', '大理白族自治州', '德宏傣族景颇族自治州', '怒江傈僳族自治州', '迪庆藏族自治州'],
      '54': ['拉萨市', '日喀则市', '昌都市', '林芝市', '山南市', '那曲市', '阿里地区'],
      '61': ['西安市', '铜川市', '宝鸡市', '咸阳市', '渭南市', '延安市', '汉中市', '榆林市', '安康市', '商洛市'],
      '62': ['兰州市', '嘉峪关市', '金昌市', '白银市', '天水市', '武威市', '张掖市', '平凉市', '酒泉市', '庆阳市', '定西市', '陇南市', '临夏回族自治州', '甘南藏族自治州'],
      '63': ['西宁市', '海东市', '海北藏族自治州', '黄南藏族自治州', '海南藏族自治州', '果洛藏族自治州', '玉树藏族自治州', '海西蒙古族藏族自治州'],
      '64': ['银川市', '石嘴山市', '吴忠市', '固原市', '中卫市'],
      '65': ['乌鲁木齐市', '克拉玛依市', '吐鲁番市', '哈密市', '昌吉回族自治州', '博尔塔拉蒙古自治州', '巴音郭楞蒙古自治州', '阿克苏地区', '克孜勒苏柯尔克孜自治州', '喀什地区', '和田地区', '伊犁哈萨克自治州', '塔城地区', '阿勒泰地区']
    }
    return cityMap[provinceCode] || []
  }

  // 添加新地址
  function addAddress(addressData) {
    // 如果设为默认地址，先清除其他默认地址
    if (addressData.isDefault) {
      addresses.value.forEach(addr => {
        addr.isDefault = false
      })
      defaultAddressId.value = null
    }

    const newAddress = {
      id: Date.now().toString(),
      name: addressData.name,
      phone: addressData.phone,
      province: addressData.province,
      city: addressData.city,
      detail: addressData.detail,
      isDefault: addressData.isDefault || false
    }

    addresses.value.push(newAddress)

    // 如果是默认地址，记录ID
    if (newAddress.isDefault) {
      defaultAddressId.value = newAddress.id
    }

    saveToLocalStorage()
    return newAddress
  }

  // 更新地址
  function updateAddress(id, addressData) {
    const index = addresses.value.findIndex(a => a.id === id)
    if (index === -1) {
      return null
    }

    // 如果设为默认地址，先清除其他默认地址
    if (addressData.isDefault) {
      addresses.value.forEach(addr => {
        addr.isDefault = false
      })
      defaultAddressId.value = id
    }

    // 更新地址信息
    addresses.value[index] = {
      ...addresses.value[index],
      name: addressData.name,
      phone: addressData.phone,
      province: addressData.province,
      city: addressData.city,
      detail: addressData.detail,
      isDefault: addressData.isDefault || false
    }

    saveToLocalStorage()
    return addresses.value[index]
  }

  // 删除地址
  function deleteAddress(id) {
    const index = addresses.value.findIndex(a => a.id === id)
    if (index === -1) {
      return false
    }

    // 如果删除的是默认地址，清除标记
    if (addresses.value[index].isDefault) {
      defaultAddressId.value = null
    }

    addresses.value.splice(index, 1)
    saveToLocalStorage()
    return true
  }

  // 设置默认地址
  function setDefaultAddress(id) {
    const address = addresses.value.find(a => a.id === id)
    if (!address) {
      return false
    }

    // 清除所有默认标记
    addresses.value.forEach(addr => {
      addr.isDefault = false
    })

    // 设置新的默认地址
    address.isDefault = true
    defaultAddressId.value = id

    saveToLocalStorage()
    return true
  }

  // 获取默认地址
  function getDefaultAddress() {
    if (!defaultAddressId.value) {
      // 如果没有默认地址ID，尝试找到第一个标记为默认的地址
      const defaultAddr = addresses.value.find(a => a.isDefault)
      if (defaultAddr) {
        defaultAddressId.value = defaultAddr.id
      }
    }
    return addresses.value.find(a => a.id === defaultAddressId.value) || null
  }

  // 根据ID获取地址
  function getAddressById(id) {
    return addresses.value.find(a => a.id === id) || null
  }

  // 获取省名称
  function getProvinceName(code) {
    const province = provinces.value.find(p => p.code === code)
    return province ? province.name : ''
  }

  // 保存到 localStorage
  function saveToLocalStorage() {
    try {
      localStorage.setItem('addresses', JSON.stringify(addresses.value))
      localStorage.setItem('defaultAddressId', defaultAddressId.value || '')
    } catch (error) {
      console.error('保存地址失败:', error)
    }
  }

  // 从 localStorage 加载
  function loadFromLocalStorage() {
    try {
      const saved = localStorage.getItem('addresses')
      if (saved) {
        addresses.value = JSON.parse(saved)
      }
      defaultAddressId.value = localStorage.getItem('defaultAddressId') || null
    } catch (error) {
      console.error('加载地址失败:', error)
      addresses.value = []
      defaultAddressId.value = null
    }
  }

  // 计算属性：地址数量
  const addressCount = computed(() => addresses.value.length)

  return {
    // 状态
    addresses,
    defaultAddressId,
    provinces,
    addressCount,

    // 方法
    getCitiesByProvince,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    getDefaultAddress,
    getAddressById,
    getProvinceName,
    saveToLocalStorage,
    loadFromLocalStorage
  }
})
