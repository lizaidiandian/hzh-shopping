import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 用户信息（user：用户，info：信息）
  const userInfo = ref(null)  // 用户信息（info：information的缩写，信息）
  const token = ref(null)  // 令牌/凭证（token：令牌，用于身份验证）

  // 登录（login：登录）
  const login = (username, password) => {  // 用户名（username：用户名），密码（password：密码）
    if (username && password) {
      token.value = 'mock-token-' + Date.now()  // mock：模拟的，token：令牌
      userInfo.value = {  // 用户信息
        id: 1,  // ID（identifier：标识符）
        username: username,  // 用户名（username：用户名）
        email: username + '@example.com',  // 邮箱（email：电子邮件）
        avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'  // 头像（avatar：头像）
      }
      localStorage.setItem('token', token.value)  // localStorage：本地存储，setItem：设置项
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))  // JSON.stringify：将对象转为字符串
      return true
    }
    return false
  }

  // 注册（register：注册）
  const register = (username, password, email) => {
    // 这里是模拟注册，实际应该调用后端 API（mock：模拟，API：接口）
    token.value = 'mock-token-' + Date.now()
    userInfo.value = {
      id: Date.now(),  // ID（identifier：标识符）
      username: username,  // 用户名（username：用户名）
      password: password,  // 密码（password：密码）
      email: email,  // 邮箱（email：电子邮件）
      avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'  // 头像（avatar：头像）
    }
    localStorage.setItem('token', token.value)
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value))  // JSON：JavaScript对象表示法
    return true
  }

  // 登出（logout：退出登录）
  const logout = () => {
    userInfo.value = null
    token.value = null
    localStorage.removeItem('token')  // removeItem：移除项
    localStorage.removeItem('userInfo')
  }

  // 检查是否已登录（check：检查，logged in：已登录）
  const isLoggedIn = () => {
    return !!token.value  // !!：将值转为布尔值
  }

  // 从 localStorage 恢复登录状态（restore：恢复，session：会话）
  const restoreSession = () => {
    const savedToken = localStorage.getItem('token')  // saved：保存的，getItem：获取项
    const savedUserInfo = localStorage.getItem('userInfo')  // userInfo：用户信息

    if (savedToken && savedUserInfo) {  // if：如果
      token.value = savedToken
      userInfo.value = JSON.parse(savedUserInfo)  // JSON.parse：将字符串转为对象
    }
  }

  // 初始化时恢复会话（initialize：初始化，restore：恢复，session：会话）
  restoreSession()

  return {
    userInfo,
    token,
    login,
    register,
    logout,
    isLoggedIn,
    restoreSession
  }
})
