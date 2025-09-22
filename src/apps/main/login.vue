<template>
  <div class="login-page">
    <!-- 量子场背景 -->
    <div class="quantum-field">
      <div class="quantum-particle" v-for="i in 30" :key="i"></div>
    </div>

    <!-- 全息网格 -->
    <div class="hologram-grid">
      <div class="grid-line horizontal" v-for="i in 8" :key="`h-${i}`"></div>
      <div class="grid-line vertical" v-for="i in 8" :key="`v-${i}`"></div>
    </div>

    <!-- 主容器 -->
    <div class="login-container">
      <!-- 全息投影边框 -->
      <div class="hologram-border">
        <div class="corner corner-tl"></div>
        <div class="corner corner-tr"></div>
        <div class="corner corner-bl"></div>
        <div class="corner corner-br"></div>
      </div>

      <!-- 安全扫描指示器 -->
      <div class="security-scanner">
        <div class="scanner-line"></div>
      </div>

      <div class="login-header">
        <div class="logo">
          <!-- 量子环 -->
          <div class="quantum-rings">
            <div class="quantum-ring" v-for="i in 4" :key="i"></div>
          </div>
          <div class="logo-icon">🔷</div>
          <h1 class="logo-text">AI 科技改变生活</h1>
        </div>
        <p class="subtitle">
          <span class="cyber-text" data-text="一次订阅 · 终生免费 · 持续收入">一次订阅 · 终生免费 · 持续收入</span>
        </p>
      </div>

      <div class="login-form">
        <div class="form-group" v-for="(field, index) in formFields" :key="field.key"
             :style="{ animationDelay: `${index * 0.15}s` }">
          <label class="form-label">
            <span class="label-text">{{ field.label }}</span>
            <div class="label-scanner"></div>
          </label>
          <div class="input-container">
            <div class="input-frame">
              <input 
                :type="field.type" 
                v-model="loginForm[field.key]"
                :placeholder="field.placeholder"
                class="form-input"
                @focus="handleInputFocus"
                @blur="handleInputBlur"
              />
              <div class="input-energy"></div>
            </div>
            <div class="input-validation" :class="{ active: loginForm[field.key] }">
              <div class="validation-dot"></div>
            </div>
          </div>
        </div>

        <div class="form-options">
          <label class="cyber-checkbox">
            <input type="checkbox" v-model="loginForm.remember" />
            <span class="checkmark">
              <div class="check-energy"></div>
            </span>
            <span class="checkbox-text">记住登录状态</span>
          </label>
          <a href="#" class="quantum-link">忘记密码？</a>
        </div>

        <button 
          class="login-btn" 
          :disabled="isDemo ? false : (!canLogin || isLogging)"
          @click="handleLogin"
        >
          <span class="btn-text">{{ isLogging ? '验证中...' : '安全登录' }}</span>
          <div class="btn-quantum-field"></div>
          <div class="btn-energy-core">
            <div class="energy-pulse" v-for="i in 4" :key="i"></div>
          </div>
        </button>
      </div>

      <div class="login-footer">
        <p class="footer-text">
          还没有账户？
          <router-link to="/register" class="quantum-link">立即注册</router-link>
        </p>
      </div>

      <!-- 系统状态 -->
      <div class="system-status">
        <div class="status-item">
          <div class="status-indicator online"></div>
          <span>系统在线</span>
        </div>
        <div class="status-item">
          <div class="status-indicator secure"></div>
          <span>安全连接</span>
        </div>
      </div>
    </div>

    <!-- 浮动数据流 -->
    <div class="data-streams">
      <div class="data-stream" v-for="i in 6" :key="i">
        <div class="data-packet" v-for="j in 8" :key="j"></div>
      </div>
    </div>

    <!-- 量子干扰 -->
    <div class="quantum-interference">
      <div class="interference-wave" v-for="i in 3" :key="i"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/shared/stores/user'
const isDemo = import.meta.env.VITE_DEMO_MODE === 'true'

// 路由和状态管理
const router = useRouter()
const userStore = useUserStore()

// 登录状态
const isLogging = ref(false)

// 表单字段配置
const formFields = ref([
  {
    key: 'username',
    label: '用户标识',
    type: 'text',
    placeholder: '输入用户名或邮箱'
  },
  {
    key: 'password',
    label: '访问密钥',
    type: 'password',
    placeholder: '输入登录密码'
  }
])

// 登录表单数据类型
interface LoginForm {
  username: string
  password: string
  remember: boolean
  [key: string]: string | boolean
}

// 登录表单数据
const loginForm = ref<LoginForm>({
  username: '',
  password: '',
  remember: false
})

// 是否可以登录
const canLogin = computed(() => {
  const ok = loginForm.value.username.trim() !== '' && 
             loginForm.value.password.trim() !== ''
  return isDemo ? true : ok
})

// 输入框聚焦处理
const handleInputFocus = (event: Event) => {
  const input = event.target as HTMLInputElement
  input.closest('.input-container')?.classList.add('focused')
}

// 输入框失焦处理
const handleInputBlur = (event: Event) => {
  const input = event.target as HTMLInputElement
  input.closest('.input-container')?.classList.remove('focused')
}

// 处理登录
const handleLogin = async () => {
  if (!canLogin.value) return
  
  isLogging.value = true
  
  try {
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // 实际实现中需要调用后端API
    userStore.setUserInfo({
      id: 'user123',
      username: loginForm.value.username,
      email: 'user@example.com'
    })
    
    userStore.setFinanceInfo({
      balance: 1250,
      aiPower: 5600,
      totalEarnings: 2350
    })
    
    userStore.setNetworkInfo({
      memberLevel: 'member',
      directReferrals: 3,
      inviteCode: 'ETC888888'
    })
    
    // 跳转到首页
    router.push('/my')
  } catch (error) {
    console.error('Login failed:', error)
  } finally {
    isLogging.value = false
  }
}

// 组件挂载时初始化
onMounted(() => {
  console.log('Quantum login system initialized!')
})
</script>

<style scoped>
/* CSS变量 */
:root {
  --primary-color: #00d4ff;
  --secondary-color: #667eea;
  --accent-color: #764ba2;
  --success-color: #00ff88;
  --warning-color: #ffaa00;
  --error-color: #ff4444;
  --text-primary: #ffffff;
  --text-secondary: rgba(255, 255, 255, 0.8);
  --text-muted: rgba(255, 255, 255, 0.6);
  --glass-bg: rgba(255, 255, 255, 0.05);
  --glass-border: rgba(255, 255, 255, 0.1);
  --quantum-glow: rgba(0, 212, 255, 0.5);
}

/* 主页面容器 */
.login-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF9E8 0%, #FFF3CF 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 量子场背景 */
.quantum-field {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.quantum-particle {
  position: absolute;
  width: 3px;
  height: 3px;
  background: var(--primary-color);
  border-radius: 50%;
  animation: quantumFloat 15s ease-in-out infinite;
  opacity: 0.6;
}

/* 全息网格 */
.hologram-grid {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  opacity: 0.1;
}

.grid-line {
  position: absolute;
  background: var(--primary-color);
  animation: gridFlicker 4s ease-in-out infinite;
}

.grid-line.horizontal {
  width: 100%;
  height: 1px;
  left: 0;
}

.grid-line.vertical {
  width: 1px;
  height: 100%;
  top: 0;
}

/* 主容器 */
.login-container {
  background: var(--glass-bg);
  backdrop-filter: blur(25px);
  border-radius: 20px;
  padding: 50px 40px;
  width: 100%;
  max-width: 420px;
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  border: 1px solid var(--glass-border);
  position: relative;
  z-index: 10;
  animation: containerPhaseIn 1.2s ease-out;
}

/* 全息投影边框 */
.hologram-border {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 22px;
  background: linear-gradient(45deg, var(--primary-color), transparent, var(--secondary-color), transparent);
  z-index: -1;
  animation: borderQuantum 3s linear infinite;
}

.corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 2px solid var(--primary-color);
  animation: cornerPulse 2s ease-in-out infinite;
}

.corner-tl {
  top: 10px;
  left: 10px;
  border-right: none;
  border-bottom: none;
}

.corner-tr {
  top: 10px;
  right: 10px;
  border-left: none;
  border-bottom: none;
}

.corner-bl {
  bottom: 10px;
  left: 10px;
  border-right: none;
  border-top: none;
}

.corner-br {
  bottom: 10px;
  right: 10px;
  border-left: none;
  border-top: none;
}

/* 安全扫描指示器 */
.security-scanner {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 20px;
  overflow: hidden;
  pointer-events: none;
}

.scanner-line {
  position: absolute;
  top: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--success-color), transparent);
  animation: securityScan 3s ease-in-out infinite;
}

/* Logo区域 */
.login-header {
  text-align: center;
  margin-bottom: 40px;
  position: relative;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  position: relative;
}

.quantum-rings {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.quantum-ring {
  position: absolute;
  border: 1px solid var(--primary-color);
  border-radius: 50%;
  animation: quantumRotate 10s linear infinite;
  opacity: 0.7;
}

.quantum-ring:nth-child(1) {
  width: 70px;
  height: 70px;
  animation-duration: 8s;
}

.quantum-ring:nth-child(2) {
  width: 90px;
  height: 90px;
  animation-duration: 12s;
  animation-direction: reverse;
}

.quantum-ring:nth-child(3) {
  width: 110px;
  height: 110px;
  animation-duration: 16s;
}

.quantum-ring:nth-child(4) {
  width: 130px;
  height: 130px;
  animation-duration: 20s;
  animation-direction: reverse;
}

.logo-icon {
  font-size: 48px;
  margin-right: 15px;
  animation: logoQuantum 3s ease-in-out infinite;
  filter: drop-shadow(0 0 20px var(--quantum-glow));
  z-index: 5;
  position: relative;
}

.logo-text {
  font-size: 36px;
  font-weight: bold;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: textQuantumGlow 2s ease-in-out infinite alternate;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 18px;
  margin-top: 10px;
}

.cyber-text {
  position: relative;
  display: inline-block;
}

.cyber-text::before,
.cyber-text::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.cyber-text::before {
  animation: cyberGlitch1 3s infinite;
  color: #ff0040;
  z-index: -1;
}

.cyber-text::after {
  animation: cyberGlitch2 3s infinite;
  color: #00ffff;
  z-index: -2;
}

/* 表单区域 */
.login-form {
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 25px;
  animation: formQuantumSlide 0.8s ease-out both;
}

.form-label {
  display: block;
  position: relative;
  margin-bottom: 10px;
}

.label-text {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.label-scanner {
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--primary-color);
  transition: width 0.3s ease;
}

.input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.input-frame {
  position: relative;
  flex: 1;
  overflow: hidden;
}

.form-input {
  width: 100%;
  padding: 16px 20px;
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  font-size: 16px;
  color: var(--text-primary);
  box-sizing: border-box;
  transition: all 0.3s ease;
  font-family: 'Courier New', monospace;
}

.form-input:focus {
  outline: none;
  border-color: var(--primary-color);
  background: rgba(0, 212, 255, 0.1);
  box-shadow: 0 0 20px var(--quantum-glow);
}

.form-input::placeholder {
  color: var(--text-muted);
}

.input-energy {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.3), transparent);
  transition: left 0.5s ease;
}

.input-container.focused .input-energy {
  left: 100%;
}

.input-container.focused .label-scanner {
  width: 100%;
}

.input-validation {
  margin-left: 15px;
  opacity: 0.3;
  transition: opacity 0.3s ease;
}

.input-validation.active {
  opacity: 1;
}

.validation-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--success-color);
  animation: validationPulse 2s ease-in-out infinite;
}

/* 表单选项 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.cyber-checkbox {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--text-secondary);
  font-size: 14px;
}

.cyber-checkbox input {
  display: none;
}

.checkmark {
  position: relative;
  width: 18px;
  height: 18px;
  border: 2px solid var(--glass-border);
  border-radius: 4px;
  margin-right: 10px;
  transition: all 0.3s ease;
}

.cyber-checkbox input:checked + .checkmark {
  border-color: var(--primary-color);
  background: rgba(0, 212, 255, 0.2);
}

.cyber-checkbox input:checked + .checkmark::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: var(--primary-color);
  font-weight: bold;
  font-size: 12px;
}

.check-energy {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 6px;
  background: var(--primary-color);
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.cyber-checkbox input:checked + .checkmark .check-energy {
  opacity: 0.3;
}

.quantum-link {
  color: var(--primary-color);
  text-decoration: none;
  font-size: 14px;
  text-shadow: 0 0 5px var(--primary-color);
  transition: all 0.3s ease;
}

.quantum-link:hover {
  text-shadow: 0 0 10px var(--primary-color);
  color: #ffffff;
}

/* 登录按钮 */
.login-btn {
  position: relative;
  width: 100%;
  padding: 18px 30px;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px var(--quantum-glow);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-text {
  position: relative;
  z-index: 2;
}

.btn-quantum-field {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s ease;
}

.login-btn:hover:not(:disabled) .btn-quantum-field {
  left: 100%;
}

.btn-energy-core {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.energy-pulse {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: energyPulse 2s ease-out infinite;
  opacity: 0;
}

.login-btn:hover:not(:disabled) .energy-pulse {
  opacity: 1;
}

/* 页脚 */
.login-footer {
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
}

/* 系统状态 */
.system-status {
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-item {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: var(--text-muted);
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 8px;
  animation: statusBlink 2s ease-in-out infinite;
}

.status-indicator.online {
  background: var(--success-color);
}

.status-indicator.secure {
  background: var(--primary-color);
}

/* 数据流 */
.data-streams {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.data-stream {
  position: absolute;
  width: 2px;
  height: 100%;
  opacity: 0.3;
}

.data-packet {
  position: absolute;
  width: 100%;
  height: 20px;
  background: linear-gradient(to bottom, transparent, var(--primary-color), transparent);
  animation: dataFlow 8s linear infinite;
}

/* 量子干扰 */
.quantum-interference {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  pointer-events: none;
  opacity: 0.1;
}

.interference-wave {
  position: absolute;
  width: 100%;
  height: 2px;
  background: var(--primary-color);
  animation: interferenceWave 6s ease-in-out infinite;
}

/* 动画关键帧 */
@keyframes quantumFloat {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
    opacity: 0.3;
  }
  50% {
    transform: translate(50px, -50px) rotate(180deg);
    opacity: 1;
  }
}

@keyframes gridFlicker {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.3; }
}

@keyframes containerPhaseIn {
  0% {
    opacity: 0;
    transform: translateY(50px) scale(0.9);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes borderQuantum {
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}

@keyframes cornerPulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

@keyframes securityScan {
  0% { top: -2px; }
  100% { top: 100%; }
}

@keyframes quantumRotate {
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}

@keyframes logoQuantum {
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-8px) scale(1.05); }
}

@keyframes textQuantumGlow {
  0% { filter: brightness(1); }
  100% { filter: brightness(1.3); }
}

@keyframes cyberGlitch1 {
  0%, 100% { transform: translate(0); }
  20% { transform: translate(-2px, 2px); }
  40% { transform: translate(-2px, -2px); }
  60% { transform: translate(2px, 2px); }
  80% { transform: translate(2px, -2px); }
}

@keyframes cyberGlitch2 {
  0%, 100% { transform: translate(0); }
  20% { transform: translate(2px, -2px); }
  40% { transform: translate(2px, 2px); }
  60% { transform: translate(-2px, -2px); }
  80% { transform: translate(-2px, 2px); }
}

@keyframes formQuantumSlide {
  0% {
    opacity: 0;
    transform: translateX(-30px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes validationPulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.7;
  }
}

@keyframes energyPulse {
  0% {
    width: 0;
    height: 0;
    opacity: 1;
  }
  100% {
    width: 200px;
    height: 200px;
    opacity: 0;
  }
}

@keyframes statusBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@keyframes dataFlow {
  0% { top: -20px; }
  100% { top: 100%; }
}

@keyframes interferenceWave {
  0% {
    top: 0%;
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    top: 100%;
    opacity: 0;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    padding: 40px 30px;
    margin: 20px;
    max-width: 90%;
  }
  
  .logo-text {
    font-size: 28px;
  }
  
  .quantum-rings {
    display: none;
  }
  
  .data-streams {
    display: none;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 30px 20px;
  }
  
  .logo-icon {
    font-size: 40px;
  }
  
  .logo-text {
    font-size: 24px;
  }
  
  .quantum-field {
    display: none;
  }
}

/* 动态定位 */
.quantum-particle:nth-child(1) { top: 10%; left: 20%; animation-delay: 0s; }
.quantum-particle:nth-child(2) { top: 30%; left: 80%; animation-delay: 2s; }
.quantum-particle:nth-child(3) { top: 60%; left: 30%; animation-delay: 4s; }
.quantum-particle:nth-child(4) { top: 80%; left: 70%; animation-delay: 1s; }
.quantum-particle:nth-child(5) { top: 20%; left: 60%; animation-delay: 3s; }
.quantum-particle:nth-child(6) { top: 70%; left: 10%; animation-delay: 5s; }
.quantum-particle:nth-child(7) { top: 40%; left: 90%; animation-delay: 1.5s; }
.quantum-particle:nth-child(8) { top: 90%; left: 40%; animation-delay: 3.5s; }

.grid-line.horizontal:nth-child(1) { top: 12.5%; }
.grid-line.horizontal:nth-child(2) { top: 25%; }
.grid-line.horizontal:nth-child(3) { top: 37.5%; }
.grid-line.horizontal:nth-child(4) { top: 50%; }
.grid-line.horizontal:nth-child(5) { top: 62.5%; }
.grid-line.horizontal:nth-child(6) { top: 75%; }
.grid-line.horizontal:nth-child(7) { top: 87.5%; }
.grid-line.horizontal:nth-child(8) { top: 100%; }

.grid-line.vertical:nth-child(9) { left: 12.5%; }
.grid-line.vertical:nth-child(10) { left: 25%; }
.grid-line.vertical:nth-child(11) { left: 37.5%; }
.grid-line.vertical:nth-child(12) { left: 50%; }
.grid-line.vertical:nth-child(13) { left: 62.5%; }
.grid-line.vertical:nth-child(14) { left: 75%; }
.grid-line.vertical:nth-child(15) { left: 87.5%; }
.grid-line.vertical:nth-child(16) { left: 100%; }

.data-stream:nth-child(1) { left: 15%; animation-delay: 0s; }
.data-stream:nth-child(2) { left: 30%; animation-delay: 1s; }
.data-stream:nth-child(3) { left: 45%; animation-delay: 2s; }
.data-stream:nth-child(4) { left: 60%; animation-delay: 3s; }
.data-stream:nth-child(5) { left: 75%; animation-delay: 4s; }
.data-stream:nth-child(6) { left: 90%; animation-delay: 5s; }

.data-packet:nth-child(1) { animation-delay: 0s; }
.data-packet:nth-child(2) { animation-delay: 1s; }
.data-packet:nth-child(3) { animation-delay: 2s; }
.data-packet:nth-child(4) { animation-delay: 3s; }
.data-packet:nth-child(5) { animation-delay: 4s; }
.data-packet:nth-child(6) { animation-delay: 5s; }
.data-packet:nth-child(7) { animation-delay: 6s; }
.data-packet:nth-child(8) { animation-delay: 7s; }

.interference-wave:nth-child(1) { top: 20%; animation-delay: 0s; }
.interference-wave:nth-child(2) { top: 50%; animation-delay: 2s; }
.interference-wave:nth-child(3) { top: 80%; animation-delay: 4s; }

.energy-pulse:nth-child(1) { animation-delay: 0s; }
.energy-pulse:nth-child(2) { animation-delay: 0.5s; }
.energy-pulse:nth-child(3) { animation-delay: 1s; }
.energy-pulse:nth-child(4) { animation-delay: 1.5s; }
/* ========== 简洁浅黄色 + 全局去动画（登录页覆盖） ========== */
:root {
  --primary-color: #F5C542 !important;
  --secondary-color: #FFE08C !important;
  --accent-color: #FFC94D !important;
  --success-color: #80C67E !important;
  --warning-color: #E6B325 !important;
  --error-color: #D94C4C !important;
  --text-primary: #2B2B2B !important;
  --text-secondary: rgba(0,0,0,0.75) !important;
  --text-muted: rgba(0,0,0,0.55) !important;
  --glass-bg: rgba(255,255,255,0.6) !important;
  --glass-border: rgba(0,0,0,0.1) !important;
}

/* 背景与字体 */
.login-page {
  background: linear-gradient(180deg, #FFF9E8 0%, #FFF3CF 100%) !important;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, "PingFang SC", "Microsoft YaHei", sans-serif !important;
}

/* 卡片容器更清晰 */
.login-container {
  background: #FFFFFF !important;
  backdrop-filter: none !important;
  border-radius: 16px !important;
  padding: 40px 30px !important;
  max-width: 460px !important;
  box-shadow: 0 12px 30px rgba(0,0,0,0.08) !important;
  border: 1px solid rgba(0,0,0,0.06) !important;
  animation: none !important;
}

/* 输入框与按钮 */
.form-input {
  background: #FAFAFA !important;
  border: 1px solid rgba(0,0,0,0.14) !important;
  color: #1f1f1f !important;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial !important;
}
.form-input:focus {
  border-color: var(--primary-color) !important;
  background: rgba(245,197,66,0.12) !important;
  box-shadow: 0 0 12px rgba(245,197,66,0.22) !important;
}
.login-btn {
  background: linear-gradient(135deg, #F5C542, #FFD46B) !important;
  color: #2B2B2B !important;
  box-shadow: none !important;
}
.login-btn:hover { transform: none !important; box-shadow: none !important; }

/* 标题配色 */
.logo-text {
  color: #8C6A00 !important;
  background: none !important;
  -webkit-background-clip: initial !important;
  -webkit-text-fill-color: initial !important;
  animation: none !important;
}

/* 彻底关闭动画/发光/粒子/扫描等干扰元素 */
.quantum-field,
.hologram-grid,
.data-streams,
.quantum-interference,
.security-scanner,
.quantum-rings,
.btn-quantum-field,
.energy-pulse {
  display: none !important;
}
.grid-line,
.logo-icon,
.cyber-text::before,
.cyber-text::after,
.validation-dot,
.scanner-line,
.quantum-ring,
.logo-icon,
.form-group,
.status-indicator {
  animation: none !important;
  filter: none !important;
  text-shadow: none !important;
}

/* 链接颜色 */
.quantum-link { color: #8C6A00 !important; text-shadow: none !important; }
.quantum-link:hover { color: #C79300 !important; text-shadow: none !important; }

</style>