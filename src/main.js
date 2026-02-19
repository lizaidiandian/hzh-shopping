import { createApp } from 'vue'  // create：创建，app：应用程序
import { createPinia } from 'pinia'  // Pinia：状态管理库
import ElementPlus from 'element-plus'  // Element Plus：UI组件库
import 'element-plus/dist/index.css'  // CSS：样式表
import './style.css'  // style：样式
import App from './App.vue'  // App：根组件
import router from './router'  // router：路由器

const app = createApp(App)  // 创建应用实例

app.use(createPinia())  // use：使用插件，createPinia：创建Pinia实例
app.use(router)  // use：使用路由
app.use(ElementPlus)  // use：使用UI组件库

app.mount('#app')  // mount：挂载到DOM元素（#app是HTML中的元素ID）
