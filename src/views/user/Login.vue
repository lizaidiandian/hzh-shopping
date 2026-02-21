<template>
  <div class="login">
    <div class="login-container">
      <el-card>
        <el-tabs v-model="activeTab">
          <el-tab-pane label="登录" name="login">
            <el-form :model="loginForm" :rules="rules" ref="loginFormRef">
              <el-form-item prop="username">
                <el-input v-model="loginForm.username" placeholder="用户名" prefix-icon="User" />
              </el-form-item>
              <el-form-item prop="password">
                <el-input v-model="loginForm.password" type="password" placeholder="密码" prefix-icon="Lock"
                  show-password />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleLogin" style="width: 100%">
                  登录
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="注册" name="register">
            <el-form :model="registerForm" :rules="rules" ref="registerFormRef">
              <el-form-item prop="username">
                <el-input v-model="registerForm.username" placeholder="用户名" prefix-icon="User" />
              </el-form-item>
              <el-form-item prop="email">
                <el-input v-model="registerForm.email" placeholder="邮箱" prefix-icon="Message" />
              </el-form-item>
              <el-form-item prop="password">
                <el-input v-model="registerForm.password" type="password" placeholder="密码" prefix-icon="Lock"
                  show-password />
              </el-form-item>
              <el-form-item prop="confirmPassword">
                <el-input v-model="registerForm.confirmPassword" type="password" placeholder="确认密码" prefix-icon="Lock"
                  show-password />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleRegister" style="width: 100%">
                  注册
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'  // ref：响应式引用
import { useRouter } from 'vue-router'  // useRouter：使用路由器
import { useUserStore } from '@/stores/user'  // useUserStore：使用用户状态管理
import { ElMessage } from 'element-plus'  // ElMessage：消息提示组件

const router = useRouter()  // router：路由器实例
const userStore = useUserStore()  // userStore：用户状态管理实例

const activeTab = ref('login')  // activeTab：当前激活的标签页（tab：标签）
const loginFormRef = ref()  // loginFormRef：登录表单引用（ref：reference引用）
const registerFormRef = ref()  // registerFormRef：注册表单引用

const loginForm = ref({  // loginForm：登录表单数据
  username: '',  // username：用户名
  password: ''  // password：密码
})

const registerForm = ref({  // registerForm：注册表单数据
  username: '',  // username：用户名
  email: '',  // email：邮箱
  password: '',  // password：密码
  confirmPassword: ''  // confirmPassword：确认密码
})

const validateConfirmPassword = (rule, value, callback) => {  // validate：验证，confirmPassword：确认密码
  if (value !== registerForm.value.password) {  // value：输入值
    callback(new Error('两次输入的密码不一致'))  // Error：错误对象
  } else {
    callback()  // callback：回调函数（验证通过）
  }
}

const rules = {  // rules：验证规则
  username: [  // username：用户名验证规则
    { required: true, message: '请输入用户名', trigger: 'blur' }  // required：必填，trigger：触发时机（blur：失焦时）
  ],
  email: [  // email：邮箱验证规则
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }  // type：类型验证
  ],
  password: [  // password：密码验证规则
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }  // min：最小长度
  ],
  confirmPassword: [  // confirmPassword：确认密码验证规则
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }  // validator：自定义验证器
  ]
}

// TODO: 处理登录（handle：处理，login：登录）
const handleLogin = () => {
  loginFormRef.value.validate(valid => {  // validate：验证表单
    if (valid) {  // valid：验证是否通过
      const success = userStore.login(loginForm.value.username, loginForm.value.password)  // success：登录是否成功
      console.log('登录结果:', success)  // console.log：控制台输出
      if (success) {
        ElMessage.success('登录成功')  // success：成功提示
        router.push('/')  // push：跳转到首页
      } else {
        ElMessage.error('用户名或密码错误')  // error：错误提示
      }
    }
  })
}

// TODO: 处理注册（handle：处理，register：注册）
const handleRegister = () => {
  registerFormRef.value.validate(valid => {
    if (valid) {
      const success = userStore.register(registerForm.value)  // register：注册方法
      if (success) {
        ElMessage.success('注册成功，请登录')  // success：成功提示
        activeTab.value = 'login'  // 切换到登录标签
      } else {
        ElMessage.error('用户名已存在')  // error：错误提示
      }
    }
  })
}
</script>

<style scoped>
.login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
  position: relative;
  overflow: hidden;
}

.login::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 50px 50px;
  animation: bgMove 20s linear infinite;
}

@keyframes bgMove {
  0% {
    transform: translate(0, 0);
  }
  100% {
    transform: translate(50px, 50px);
  }
}

.login-container {
  width: 420px;
  position: relative;
  z-index: 1;
}

:deep(.el-card) {
  border-radius: 20px;
  border: none;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

:deep(.el-card__body) {
  padding: 40px;
}

:deep(.el-tabs__header) {
  margin-bottom: 30px;
}

:deep(.el-tabs__item) {
  font-size: 16px;
  font-weight: 600;
}

:deep(.el-tabs__active-bar) {
  height: 3px;
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
}

:deep(.el-input__wrapper) {
  border-radius: 10px;
  padding: 12px 15px;
  box-shadow: none;
  border: 2px solid #e4e7ed;
  transition: all 0.3s;
}

:deep(.el-input__wrapper:hover) {
  border-color: #c0c4cc;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

:deep(.el-input__prefix-inner) {
  color: #909399;
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, #74B9FF 0%, #409EFF 100%);
  border: none;
  border-radius: 10px;
  padding: 14px;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.3s;
}

:deep(.el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}
</style>
