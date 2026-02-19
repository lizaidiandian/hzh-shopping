import { defineStore } from 'pinia'
import { ref } from 'vue'

// 生成100个模拟商品数据（generate：生成，mock：模拟，products：商品）
const generateMockProducts = () => {
  const categories = ['手机', '电脑', '耳机', '平板', '手表', '音箱', '配件', '相机', '游戏机', '智能家居']  // categories：分类的复数

  const phoneNames = [  // phone：手机，names：名称的复数
    'iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15', 'iPhone 14 Pro Max', 'iPhone 14',
    'Samsung Galaxy S24 Ultra', 'Samsung Galaxy S24+', 'Samsung Galaxy S24',
    'Huawei Mate 60 Pro', 'Huawei P60 Pro', 'Huawei Nova 11',
    'Xiaomi 14 Ultra', 'Xiaomi 14 Pro', 'Xiaomi 13',
    'OPPO Find X7 Pro', 'OPPO Reno 11 Pro', 'OPPO Find N3',
    'vivo X100 Pro', 'vivo X90s', 'vivo S18 Pro',
    'OnePlus 12', 'OnePlus Open', 'OnePlus Ace 3',
    'Realme GT5 Pro', 'Realme 12 Pro+', 'Realme 11x'
  ]

  const laptopNames = [  // laptop：笔记本电脑
    'MacBook Pro 16英寸 M3 Max', 'MacBook Pro 14英寸 M3 Pro', 'MacBook Air 15英寸 M3',
    'MacBook Air 13英寸 M2', 'Dell XPS 15', 'Dell XPS 13',
    'Lenovo ThinkPad X1 Carbon', 'Lenovo Yoga Pro 14s', 'Lenovo Legion Pro 7i',
    'ASUS ROG Zephyrus G14', 'ASUS ZenBook Pro 14', 'ASUS Vivobook Pro 15',
    'HP Spectre x360', 'HP Envy 16', 'HP Omen 16',
    'Microsoft Surface Laptop 5', 'Surface Pro 9', 'Surface Book 3',
    'Razer Blade 16', 'Razer Blade 14', 'Alienware x16'
  ]

  const headphoneNames = [  // headphone：耳机
    'AirPods Pro 2', 'AirPods Max', 'AirPods 3',
    'Sony WH-1000XM5', 'Sony WF-1000XM5', 'Sony LinkBuds S',
    'Bose QuietComfort Ultra', 'Bose QuietComfort Earbuds 2', 'Bose Sport Earbuds',
    'Sennheiser MOMENTUM 4', 'Sennheiser IE 600', 'Sennheiser HD 600',
    'JBL Tour Pro 2', 'JBL Live Pro 2', 'JBL Tune Buds 2',
    'Beats Studio Pro', 'Beats Fit Pro', 'Beats Studio Buds+',
    'Samsung Galaxy Buds2 Pro', 'Galaxy Buds FE', 'Galaxy Buds Live'
  ]

  const tabletNames = [  // tablet：平板电脑
    'iPad Pro 12.9英寸 M2', 'iPad Pro 11英寸 M2', 'iPad Air 5', 'iPad 10',
    'Samsung Galaxy Tab S9 Ultra', 'Galaxy Tab S9+', 'Galaxy Tab S9',
    'Huawei MatePad Pro 13.2', 'MatePad Air', 'MatePad 11.5',
    'Xiaomi Pad 6 Pro', 'Xiaomi Pad 6 Max', 'Xiaomi Pad 6',
    'Lenovo Tab P12 Pro', 'Lenovo Yoga Pad Pro', 'Lenovo Tab M11',
    'Microsoft Surface Pro 11', 'Surface Go 4', 'Surface Pro 9',
    'ASUS Zenpad S 8', 'ASUS ROG Flow Z13', 'ASUS Vivobook S 15 OLED'
  ]

  const watchNames = [  // watch：手表
    'Apple Watch Series 9', 'Apple Watch Ultra 2', 'Apple Watch SE 2',
    'Samsung Galaxy Watch 6', 'Galaxy Watch 6 Classic', 'Galaxy Watch 5 Pro',
    'Huawei Watch GT 4', 'Huawei Watch 4 Pro', 'Huawei Watch Ultimate',
    'Garmin Fenix 7X Sapphire Solar', 'Garmin Epix Pro Gen2', 'Garmin Forerunner 965',
    'Fossil Gen 6', 'Fossil Gen 5 Wellness Edition', 'Fossil Hybrid HR',
    'Amazfit GTR 4', 'Amazfit GTS 4', 'Amazfit Balance',
    'TicWatch Pro 5', 'TicWatch E3', 'TicWatch C2+',
    'Fitbit Sense 2', 'Fitbit Versa 4', 'Fitbit Charge 6'
  ]

  const speakerNames = [  // speaker：音箱/扬声器
    'HomePod mini', 'HomePod 2', 'HomePod 2nd Gen',
    'Sonos Era 300', 'Sonos Era 100', 'Sonos Move 2',
    'Bose SoundLink Max', 'Bose SoundLink Flex', 'Bose Smart Soundbar 600',
    'JBL Flip 6', 'JBL Charge 5', 'JBL Pulse 5',
    'Harman Kardon Aura Studio 4', 'Harman Kardon Onyx Studio', 'Harman Kardon Citation',
    'Marshall Acton III', 'Marshall Stanmore III', 'Marshall Woburn III',
    'Sony SRS-XG300', 'Sony SRS-XB100', 'Sony HT-G700',
    'B&O Beoplay A9', 'B&O Beoplay A1', 'B&O Beosound Level'
  ]

  const accessoryNames = [  // accessory：配件
    'MagSafe 充电器', 'MagSafe 电池包', 'MagSafe 手机壳',
    'AirTag 4件装', 'AirTag 单个装', 'Apple Pencil 2',
    'Magic Keyboard', 'Magic Mouse', 'Magic Trackpad',
    'USB-C 转闪电连接线', 'USB-C 转 USB 转换器', 'Thunderbolt 4 连接线',
    'Anker 733 充电宝', 'Anker 735 充电器', 'Anker 675 桌面充电器',
    '绿联 65W 充电器', '绿联 氮化镓充电宝', '绿联 Type-C 数据线',
    '小米无线充电宝 10000mAh', '小米67W 充电器', '小米二合一充电器',
    '三星 45W 充电器', '三星无线充电板', '三星 10000mAh 充电宝'
  ]

  const cameraNames = [  // camera：相机
    'Sony A7R V', 'Sony A7 IV', 'Sony A6700',
    'Canon EOS R5', 'Canon EOS R6 Mark II', 'Canon EOS R8',
    'Nikon Z8', 'Nikon Zf', 'Nikon Z30',
    'Fujifilm X-T5', 'Fujifilm X-S20', 'Fujifilm X100VI',
    'DJI Ronin 4D', 'DJI RS3 Pro', 'DJI Osmo Action 4',
    'GoPro Hero 12 Black', 'GoPro Hero 11 Black', 'GoPro Hero 10 Black',
    'Insta360 X4', 'Insta360 Ace Pro', 'Insta360 ONE RS'
  ]

  const gameConsoleNames = [  // game：游戏，console：主机
    'PlayStation 5', 'PS5 数字版', 'PS5 Slim',
    'Xbox Series X', 'Xbox Series S', 'Xbox Series X 宇宙限量版',
    'Nintendo Switch OLED', 'Switch Lite', 'Switch 2',
    'Steam Deck OLED', 'Steam Deck LCD', 'ROG Ally',
    'Lenovo Legion Go', 'MSI Claw', 'PlayStation Portal',
    'PS VR2', 'Meta Quest 3', 'Meta Quest Pro',
    'Nintendo Labo', 'Amiibo 手办', 'Pokémon GO Plus+'
  ]

  const smartHomeNames = [  // smart：智能，home：家居
    '小米智能门锁 Pro', '小米智能门锁 E', '小米智能门锁 M20',
    '小米扫地机器人 2 Pro', '小米扫拖机器人 2', '米家洗地机',
    '戴森 V15 Detect', '戴森 V12 Detect Slim', '戴森 V8 Fluffy',
    '石头 G20', '石头 P10 Pro', '石头 Q10',
    '科沃斯 T20 Pro', '科沃斯 X1 Pro', '科沃斯 N9+',
    '小米智能摄像头', '小米室外摄像机', '小米智能猫眼',
    'Aqara 烟雾报警器', 'Aqara 水浸传感器', 'Aqara 人体传感器',
    'Philips Hue 智能灯泡', 'Philips Hue 灯带', 'Philips 智能插座'
  ]

  const descriptions = [  // description：描述
    '全新升级，性能强劲，外观精美',
    '超长续航，轻薄便携，办公娱乐两不误',
    '旗舰配置，极致体验，值得拥有',
    '专业级影像系统，捕捉每一精彩瞬间',
    '智能降噪，沉浸式音乐体验',
    '高清大屏，视觉盛宴，畅享影音',
    '快速充电，持久耐用，出行无忧',
    '智能互联，语音控制，科技生活',
    '精密工艺，品质保证，物超所值',
    '创新设计，引领潮流，时尚首选'
  ]

  const products = []  // products：商品列表
  let id = 1  // id：标识符

  // 辅助函数：从数组中随机选择（helper：辅助，function：函数，random：随机，choice：选择）
  const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)]  // arr：array数组，floor：向下取整

  // 辅助函数：生成随机价格（generate：生成，random：随机，price：价格）
  const randomPrice = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min  // min：最小值，max：最大值

  // 辅助函数：生成随机评分（rating：评分）
  const randomRating = () => (Math.random() * 1.5 + 3.5).toFixed(1)  // toFixed：保留小数位

  // 辅助函数：生成随机库存（stock：库存）
  const randomStock = () => Math.floor(Math.random() * 200) + 10

  // 辅助函数：生成 Picsum 图片 URL（image：图片，URL：统一资源定位符/网址）
  const generateImage = (seed, width = 400, height = 400) => {  // seed：种子，width：宽度，height：高度
    return `https://picsum.photos/seed/${seed}/${width}/${height}`
  }

  // 生成各类商品（category：分类）
  const categoriesData = [  // data：数据
    { category: '手机', names: phoneNames },  // category：分类，names：名称列表
    { category: '电脑', names: laptopNames },
    { category: '耳机', names: headphoneNames },
    { category: '平板', names: tabletNames },
    { category: '手表', names: watchNames },
    { category: '音箱', names: speakerNames },
    { category: '配件', names: accessoryNames },
    { category: '相机', names: cameraNames },
    { category: '游戏机', names: gameConsoleNames },
    { category: '智能家居', names: smartHomeNames }
  ]

  // 每个分类生成10个商品，共100个（forEach：对每个元素执行）
  categoriesData.forEach(({ category, names }) => {
    for (let i = 0; i < 10; i++) {  // let i：循环变量
      const name = names[i % names.length]  // %：取余运算符
      const priceMap = {  // priceMap：价格映射表（map：映射）
        '手机': [1000, 15000],
        '电脑': [3000, 25000],
        '耳机': [99, 5000],
        '平板': [1000, 10000],
        '手表': [500, 8000],
        '音箱': [100, 8000],
        '配件': [50, 2000],
        '相机': [2000, 40000],
        '游戏机': [800, 6000],
        '智能家居': [100, 5000]
      }

      const stock = randomStock()
      const rating = parseFloat(randomRating())
      const price = randomPrice(priceMap[category][0], priceMap[category][1])

      // 生成商品标签
      const tags = []

      // 新品标签（前20个商品）
      if (id <= 20) {
        tags.push('新品')
      }

      // 热销标签（随机）
      if (Math.random() > 0.7) {
        tags.push('热销')
      }

      // 促销标签（随机）
      if (Math.random() > 0.8) {
        tags.push('促销')
      }

      // 高好评标签
      if (rating >= 4.8) {
        tags.push('好评')
      }

      // 库存紧张标签
      if (stock <= 30) {
        tags.push('库存紧张')
      }

      products.push({  // push：推入数组
        id: id++,  // id++：自增
        name: name,  // name：名称
        price: price,  // price：价格
        category: category,  // category：分类
        image: generateImage(`${category}-${i}`),  // image：图片
        stock: stock,  // stock：库存
        description: randomChoice(descriptions) + '，' + randomChoice(descriptions).toLowerCase(),  // description：描述，toLowerCase：转小写
        rating: rating,  // rating：评分，parseFloat：解析为浮点数
        tags: tags  // tags：标签数组
      })
    }
  })

  return products  // return：返回
}

const mockProducts = generateMockProducts()  // mockProducts：模拟商品数据

export const useProductStore = defineStore('product', () => {
  // 商品列表（products：商品）
  const products = ref(mockProducts)

  // 当前分类（current：当前的，category：分类）
  const currentCategory = ref('全部')

  // 搜索关键词（search：搜索，keyword：关键词）
  const searchKeyword = ref('')

  // 排序方式（sort：排序，by：方式）
  const sortBy = ref('default')  // default: 默认, price_asc: 价格升序, price_desc: 价格降序, rating: 评分

  // 获取所有商品（get：获取，all：所有）
  const getAllProducts = () => {
    return products.value  // value：值
  }

  // 根据ID获取商品（by：通过，ID：标识符）
  const getProductById = (id) => {
    return products.value.find(p => p.id === parseInt(id))  // find：查找，parseInt：解析为整数
  }

  // 根据分类筛选商品（by：通过，category：分类，filter：筛选）
  const getProductsByCategory = (category) => {
    if (category === '全部') {  // if：如果
      return products.value
    }
    return products.value.filter(p => p.category === category)  // filter：过滤/筛选
  }

  // 搜索商品（search：搜索）
  const searchProducts = (keyword) => {
    if (!keyword) {  // !keyword：如果没有关键词
      return products.value
    }
    const lowerKeyword = keyword.toLowerCase()  // lowerKeyword：小写关键词，toLowerCase：转小写
    return products.value.filter(p =>
      p.name.toLowerCase().includes(lowerKeyword) ||  // includes：包含
      p.description.toLowerCase().includes(lowerKeyword)
    )
  }

  // 获取所有分类（categories：分类的复数）
  const getCategories = () => {
    const categories = ['全部', ...new Set(products.value.map(p => p.category))]  // Set：集合（去重），map：映射
    return categories
  }

  // 筛选商品（分类 + 搜索 + 排序）（filter：筛选）
  const getFilteredProducts = () => {
    let result = products.value  // result：结果

    // 按分类筛选
    if (currentCategory.value !== '全部') {
      result = result.filter(p => p.category === currentCategory.value)
    }

    // 按关键词搜索
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      result = result.filter(p =>
        p.name.toLowerCase().includes(keyword) ||
        p.description.toLowerCase().includes(keyword)
      )
    }

    // 排序
    if (sortBy.value === 'price_asc') {
      result = result.sort((a, b) => a.price - b.price)  // 价格升序
    } else if (sortBy.value === 'price_desc') {
      result = result.sort((a, b) => b.price - a.price)  // 价格降序
    } else if (sortBy.value === 'rating') {
      result = result.sort((a, b) => b.rating - a.rating)  // 评分降序
    } else if (sortBy.value === 'stock') {
      result = result.sort((a, b) => b.stock - a.stock)  // 库存降序
    }

    return result
  }

  return {
    products,
    currentCategory,
    searchKeyword,
    sortBy,
    getAllProducts,
    getProductById,
    getProductsByCategory,
    searchProducts,
    getCategories,
    getFilteredProducts
  }
})
