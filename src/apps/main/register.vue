<template>
  <div class="register-page">
    <!-- 数字雨背景 -->
    <div class="matrix-rain">
      <div class="matrix-column" v-for="i in 20" :key="i">
        <span v-for="j in 30" :key="j" class="matrix-char">{{ getRandomChar() }}</span>
      </div>
    </div>

    <!-- 全息扫描网格 -->
    <div class="hologram-grid">
      <div class="grid-line horizontal" v-for="i in 10" :key="`h-${i}`"></div>
      <div class="grid-line vertical" v-for="i in 10" :key="`v-${i}`"></div>
    </div>

    <!-- 主容器 -->
    <div class="register-container">
      <!-- 全息投影边框 -->
      <div class="hologram-border">
        <div class="corner corner-tl"></div>
        <div class="corner corner-tr"></div>
        <div class="corner corner-bl"></div>
        <div class="corner corner-br"></div>
      </div>

      <div class="register-header">
        <div class="logo">
          <!-- 能量核心 -->
          <div class="energy-core">
            <div class="core-ring" v-for="i in 3" :key="i"></div>
          </div>
          <div class="logo-icon">🔷</div>
          <h1 class="logo-text">AI 科技改变生活</h1>
        </div>
        <p class="subtitle">
          <span class="glitch-text" data-text="一次订阅 · 终生免费 · 持续收入">一次订阅 · 终生免费 · 持续收入</span>
        </p>
      </div>

      <div class="register-form">
        <div class="form-group" v-for="(field, index) in formFields" :key="field.key"
             :style="{ animationDelay: `${index * 0.1}s` }">
          <label class="form-label" :for="`field-${field.key}`">
            <span class="label-text">{{ field.label }}</span>
            <div class="label-glow"></div>
          </label>
          <div class="input-container">
            <input 
              :id="`field-${field.key}`"
              :type="field.type" 
              v-model="registerForm[field.key]"
              :placeholder="field.placeholder"
              class="form-input"
              @focus="handleInputFocus"
              @blur="handleInputBlur"
            />
            <div class="input-scan-line"></div>
            <div class="input-glow"></div>
          </div>
          <div class="input-hint" v-if="field.hint">{{ field.hint }}</div>
        </div>

        <div class="form-agreement">
          <label class="hologram-checkbox">
            <input type="checkbox" v-model="registerForm.agree" />
            <span class="checkmark">
              <div class="check-glow"></div>
            </span>
            <span class="agreement-text">
              我已阅读并同意
              <router-link to="/terms" class="neon-link">用户协议</router-link>
              和
              <router-link to="/privacy" class="neon-link">隐私政策</router-link>
            </span>
          </label>
        </div>

        <div class="form-error" v-if="errorMsg">{{ errorMsg }}</div>

        <button 
          class="register-btn" 
          :disabled="isDemo ? false : (!canRegister || isRegistering)"
          @click="handleRegister"
          :aria-busy="isRegistering"
        >
          <span class="btn-text">{{ isRegistering ? '注册中...' : '立即注册' }}</span>
          <div class="btn-energy-field"></div>
          <div class="btn-particles">
            <div class="particle" v-for="i in 6" :key="i"></div>
          </div>
        </button>
      </div>

      <div class="register-footer">
        <p class="footer-text">
          已有账户？
          <router-link to="/login" class="neon-link">立即登录</router-link>
        </p>
      </div>

      <!-- 状态指示器 -->
      <div class="status-indicators">
        <div class="status-dot" :class="{ active: registerForm.username }"></div>
        <div class="status-dot" :class="{ active: registerForm.email }"></div>
        <div class="status-dot" :class="{ active: registerForm.password }"></div>
        <div class="status-dot" :class="{ active: registerForm.confirmPassword }"></div>
        <div class="status-dot" :class="{ active: registerForm.inviteCode }"></div>
      </div>
    </div>

    <!-- 浮动几何体 -->
    <div class="floating-geometry">
      <div class="geo-shape cube"></div>
      <div class="geo-shape pyramid"></div>
      <div class="geo-shape sphere"></div>
    </div>

    <!-- 能量波纹 -->
    <div class="energy-ripples">
      <div class="ripple" v-for="i in 5" :key="i"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/shared/stores/user'
import { validateUsername, validatePassword, validateInviteCode } from '@/shared/utils/validators'
import { supabase } from '@/shared/services/supabase'
import { usernameToEmail } from '@/shared/utils/auth'
import { useAuth } from '@/shared/composables/useAuth'

const isDemo = import.meta.env.VITE_DEMO_MODE === 'true'

// 路由和状态管理
const router = useRouter()
const userStore = useUserStore()

// 注册状态
const isRegistering = ref(false)
const errorMsg = ref('')

// 表单字段配置
const formFields = ref([
  {
    key: 'username',
    label: '用户名',
    type: 'text',
    placeholder: '请输入用户名',
    hint: '任意用户名皆可'
  },
  {
    key: 'password',
    label: '登录密码',
    type: 'password',
    placeholder: '请输入6位数字密码',
    hint: '仅需6位数字，例如 123456'
  },
  {
    key: 'inviteCode',
    label: '邀请码',
    type: 'text',
    placeholder: '请输入邀请人的唯一邀请码',
    hint: '6-10位字母或数字'
  }
])

// 注册表单数据类型
interface RegisterForm {
  username: string
  password: string
  inviteCode: string
  agree: boolean
  [key: string]: string | boolean
}

// 注册表单数据
const registerForm = ref<RegisterForm>({
  username: '',
  password: '',
  inviteCode: '',
  agree: true
})

// 是否可以注册
const canRegister = computed(() => {
  const usernameOk = String(registerForm.value.username || '').trim().length > 0
  const pwdOk = /^\d{6}$/.test(String(registerForm.value.password || ''))
  const inviteOk = validateInviteCode(String(registerForm.value.inviteCode || ''))
  const ok = usernameOk && pwdOk && inviteOk
  return isDemo ? ok : ok
})

// 生成随机字符（数字雨效果）
const getRandomChar = () => {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
  return chars.charAt(Math.floor(Math.random() * chars.length))
}

// 输入框聚焦处理
const handleInputFocus = (event: Event) => {
  const input = event.target as HTMLInputElement
  let el: HTMLElement | null = input as unknown as HTMLElement
  while (el && !el.classList.contains('form-group')) {
    el = el.parentElement
  }
  el?.classList.add('focused')
}

// 输入框失焦处理
const handleInputBlur = (event: Event) => {
  const input = event.target as HTMLInputElement
  let el: HTMLElement | null = input as unknown as HTMLElement
  while (el && !el.classList.contains('form-group')) {
    el = el.parentElement
  }
  el?.classList.remove('focused')
}

// 处理注册（仅用户名+密码，内部用占位邮箱）
const handleRegister = async () => {
  if (!canRegister.value) return
  isRegistering.value = true
  errorMsg.value = ''

  const username = String(registerForm.value.username || '').trim()
  const password = String(registerForm.value.password || '')
  const inviteCode = String(registerForm.value.inviteCode || '').trim()
  const email = usernameToEmail(username)
  const { register } = useAuth()

  if (isDemo) {
    // Demo 下也要求邀请码非空，便于市场演示
    await new Promise(r => setTimeout(r, 800))
    userStore.setUserInfo({ id: 'demo-user', username })
    userStore.setFinanceInfo({ balance: 0, aiPower: 0, totalEarnings: 0 })
    // 新用户的“自己邀请码”在真实后端会生成，这里仅演示为空
    userStore.setNetworkInfo({ memberLevel: 'normal', directReferrals: 0, inviteCode: '' })
    try {
      // 演示跳转到登录页，更贴近真实注册后流程
      router.push('/login')
    } catch {}
    isRegistering.value = false
    return
  }

  try {
    const res = await register(username, email, password, inviteCode)
    if (!res.success) {
      const msg = (res.error as any)?.message || '注册失败，请稍后重试'
      errorMsg.value = msg
      return
    }
    // 成功后引导去登录
    router.push('/login')
  } catch (e: any) {
    errorMsg.value = e?.message || '注册失败，请稍后重试'
  } finally {
    isRegistering.value = false
  }
}

// 组件挂载时初始化
onMounted(() => {
  console.log('Holographic register page mounted!')
})
</script>

<style scoped>
/* CSS变量 */
:root {
  /* 浅黄色主题调色 */
  --primary-color: #F5C542;         /* 主浅黄 */
  --secondary-color: #FFE08C;       /* 次级淡黄 */
  --accent-color: #FFC94D;          /* 强调黄 */
  --success-color: #80C67E;         /* 成功绿，降低饱和度以适配浅底 */
  --warning-color: #E6B325;         /* 警示黄棕 */
  --error-color: #D94C4C;           /* 错误红，偏柔和 */
  /* 文本颜色在浅色背景上使用深色系以保证对比度 */
  --text-primary: #2B2B2B;
  --text-secondary: rgba(0, 0, 0, 0.75);
  --text-muted: rgba(0, 0, 0, 0.55);
  /* 玻璃态与边框在浅色下提高可见度 */
  --glass-bg: rgba(255, 255, 255, 0.6);
  --glass-border: rgba(0, 0, 0, 0.1);
}

/* 主页面容器 */
.register-page {
  min-height: 100vh;
  /* 更简洁、对比更好的浅色背景 */
  background: linear-gradient(180deg, #FFF9E8 0%, #FFF3CF 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 数字雨背景 */
.matrix-rain {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  opacity: 0.03;
}

.matrix-column {
  position: absolute;
  top: -100%;
  width: 20px;
  height: 200%;
  animation: matrixFall 10s linear infinite;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  color: var(--primary-color);
}

.matrix-char {
  display: block;
  line-height: 20px;
  animation: matrixGlow 2s ease-in-out infinite;
}

/* 全息网格 */
.hologram-grid {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  opacity: 0.04;
}

.grid-line {
  position: absolute;
  background: rgba(0,0,0,0.08);
  animation: none;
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
.register-container {
  background: #FFFFFF;
  backdrop-filter: none;
  border-radius: 16px;
  padding: 36px 28px;
  width: 100%;
  max-width: 460px;
  box-shadow: 0 12px 30px rgba(0,0,0,0.08);
  border: 1px solid rgba(0,0,0,0.06);
  position: relative;
  z-index: 10;
  animation: containerMaterialize 0.6s ease-out;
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
  animation: none;
}

.corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 2px solid var(--primary-color);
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

/* Logo区域 */
.register-header {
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

.energy-core {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.core-ring {
  position: absolute;
  border: 1px solid var(--primary-color);
  border-radius: 50%;
  animation: coreRotate 8s linear infinite;
}

.core-ring:nth-child(1) {
  width: 60px;
  height: 60px;
  animation-duration: 8s;
}

.core-ring:nth-child(2) {
  width: 80px;
  height: 80px;
  animation-duration: 12s;
  animation-direction: reverse;
}

.core-ring:nth-child(3) {
  width: 100px;
  height: 100px;
  animation-duration: 16s;
}

.logo-icon {
  font-size: 50px;
  margin-right: 15px;
  animation: none;
  filter: none;
  z-index: 5;
  position: relative;
}

.logo-text {
  font-size: 36px;
  font-weight: 800;
  color: #8C6A00;
  -webkit-background-clip: initial;
  -webkit-text-fill-color: initial;
  background-clip: initial;
  animation: none;
}

.subtitle {
  color: var(--text-secondary);
  font-size: 18px;
  margin-top: 10px;
}

.glitch-text {
  position: relative;
  display: inline-block;
}

.glitch-text::before,
.glitch-text::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.glitch-text::before {
  animation: none;
  color: transparent;
  z-index: -1;
}

.glitch-text::after {
  animation: none;
  color: transparent;
  z-index: -2;
}

/* 表单区域 */
.register-form {
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 20px;
  animation: none;
}

.form-label {
  display: block;
  position: relative;
  margin-bottom: 10px;
}

.label-text {
  font-size: 14px;
  color: #333333;
  font-weight: 600;
  text-transform: none;
  letter-spacing: 0.2px;
}

.label-glow {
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
  overflow: hidden;
}

.form-input {
  width: 100%;
  padding: 14px 14px;
  background: #FAFAFA;
  border: 1px solid rgba(0,0,0,0.14);
  border-radius: 10px;
  font-size: 15px;
  color: #1f1f1f;
  box-sizing: border-box;
  transition: all 0.2s ease;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial;
}

.form-input:focus {
  outline: none;
  border-color: var(--primary-color);
  background: rgba(245, 197, 66, 0.12);
  box-shadow: 0 0 20px rgba(245, 197, 66, 0.28);
}

.form-input::placeholder {
  color: rgba(0,0,0,0.45);
}

.input-scan-line {
  display: none;
}

.input-container.focused .input-scan-line {
  left: 100%;
}

.form-group.focused .label-glow {
  width: 100%;
}

.input-glow {
  display: none;
}

.input-container.focused .input-glow {
  opacity: 0.5;
}

.input-hint {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 8px;
  font-style: italic;
}

/* 协议复选框 */
.form-agreement {
  margin-bottom: 30px;
}

.hologram-checkbox {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--text-secondary);
  font-size: 14px;
}

.hologram-checkbox input {
  display: none;
}

.checkmark {
  position: relative;
  width: 20px;
  height: 20px;
  border: 2px solid var(--glass-border);
  border-radius: 4px;
  margin-right: 12px;
  transition: all 0.3s ease;
}

.hologram-checkbox input:checked + .checkmark {
  border-color: var(--primary-color);
  background: rgba(245, 197, 66, 0.22);
}

.hologram-checkbox input:checked + .checkmark::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: var(--primary-color);
  font-weight: bold;
}

.check-glow {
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

.hologram-checkbox input:checked + .checkmark .check-glow {
  opacity: 0.3;
}

.neon-link {
  color: #8C6A00;
  text-decoration: none;
  text-shadow: none;
  transition: color 0.2s ease;
}

.neon-link:hover {
  color: #C79300;
}

/* 注册按钮 */
.register-btn {
  position: relative;
  width: 100%;
  padding: 18px 30px;
  background: linear-gradient(135deg, #F5C542, #FFD46B);
  color: #2B2B2B;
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

.register-btn:hover:not(:disabled) {
  transform: none;
  box-shadow: none;
}

.register-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-text {
  position: relative;
  z-index: 2;
}

.btn-energy-field {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s ease;
}

.register-btn:hover:not(:disabled) .btn-energy-field {
  left: 100%;
}

.btn-particles {
  display: none;
}

.btn-particles .particle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: #2B2B2B;
  border-radius: 50%;
  opacity: 0;
  animation: btnParticleFloat 2s ease-in-out infinite;
}

.register-btn:hover:not(:disabled) .btn-particles .particle {
  opacity: 1;
}

/* 页脚 */
.register-footer {
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
}

/* 状态指示器 */
.status-indicators {
  position: absolute;
  top: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--glass-border);
  transition: all 0.3s ease;
}

.status-dot.active {
  background: var(--success-color);
  box-shadow: 0 0 10px var(--success-color);
}

/* 浮动几何体 */
.floating-geometry {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.geo-shape {
  position: absolute;
  opacity: 0.1;
  animation: geoFloat 20s ease-in-out infinite;
}

.cube {
  width: 30px;
  height: 30px;
  background: var(--primary-color);
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.pyramid {
  width: 0;
  height: 0;
  border-left: 15px solid transparent;
  border-right: 15px solid transparent;
  border-bottom: 25px solid var(--secondary-color);
  top: 60%;
  right: 15%;
  animation-delay: 5s;
}

.sphere {
  width: 25px;
  height: 25px;
  border-radius: 50%;
  background: var(--accent-color);
  top: 80%;
  left: 80%;
  animation-delay: 10s;
}

/* 能量波纹 */
.energy-ripples {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1;
  pointer-events: none;
}

.ripple {
  position: absolute;
  border: 1px solid var(--primary-color);
  border-radius: 50%;
  animation: rippleExpand 4s ease-out infinite;
  opacity: 0.3;
}

/* 动画关键帧 */
@keyframes matrixFall {
  0% { top: -100%; }
  100% { top: 100%; }
}

@keyframes matrixGlow {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

@keyframes gridPulse {
  0%, 100% { opacity: 0.1; }
  50% { opacity: 0.3; }
}

@keyframes containerMaterialize {
  0% {
    opacity: 0;
    transform: translateY(50px) scale(0.9);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes borderScan {
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}

@keyframes coreRotate {
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}

@keyframes logoHover {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

@keyframes textShimmer {
  0% { filter: brightness(1); }
  100% { filter: brightness(1.3); }
}

@keyframes glitch-1 {
  0%, 100% { transform: translate(0); }
  20% { transform: translate(-2px, 2px); }
  40% { transform: translate(-2px, -2px); }
  60% { transform: translate(2px, 2px); }
  80% { transform: translate(2px, -2px); }
}

@keyframes glitch-2 {
  0%, 100% { transform: translate(0); }
  20% { transform: translate(2px, -2px); }
  40% { transform: translate(2px, 2px); }
  60% { transform: translate(-2px, -2px); }
  80% { transform: translate(-2px, 2px); }
}

@keyframes formSlideIn {
  0% {
    opacity: 0;
    transform: translateX(-30px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes btnParticleFloat {
  0% {
    transform: translateY(0) scale(0);
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
  100% {
    transform: translateY(-20px) scale(1);
    opacity: 0;
  }
}

@keyframes geoFloat {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-30px) rotate(180deg);
  }
}

@keyframes rippleExpand {
  0% {
    width: 0;
    height: 0;
    opacity: 0.8;
  }
  100% {
    width: 300px;
    height: 300px;
    opacity: 0;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .register-container {
    padding: 40px 30px;
    margin: 20px;
    max-width: 90%;
  }
  
  .logo-text {
    font-size: 28px;
  }
  
  .energy-core {
    display: none;
  }
  
  .floating-geometry {
    display: none;
  }
}

@media (max-width: 480px) {
  .register-container {
    padding: 30px 20px;
  }
  
  .logo-icon {
    font-size: 40px;
  }
  
  .logo-text {
    font-size: 24px;
  }
  
  .matrix-rain {
    display: none;
  }
}

/* 动态定位 */
.matrix-column:nth-child(1) { left: 5%; animation-delay: 0s; }
.matrix-column:nth-child(2) { left: 10%; animation-delay: 1s; }
.matrix-column:nth-child(3) { left: 15%; animation-delay: 2s; }
.matrix-column:nth-child(4) { left: 20%; animation-delay: 0.5s; }
.matrix-column:nth-child(5) { left: 25%; animation-delay: 1.5s; }
.matrix-column:nth-child(6) { left: 30%; animation-delay: 2.5s; }
.matrix-column:nth-child(7) { left: 35%; animation-delay: 0.8s; }
.matrix-column:nth-child(8) { left: 40%; animation-delay: 1.8s; }
.matrix-column:nth-child(9) { left: 45%; animation-delay: 2.8s; }
.matrix-column:nth-child(10) { left: 50%; animation-delay: 0.3s; }
.matrix-column:nth-child(11) { left: 55%; animation-delay: 1.3s; }
.matrix-column:nth-child(12) { left: 60%; animation-delay: 2.3s; }
.matrix-column:nth-child(13) { left: 65%; animation-delay: 0.7s; }
.matrix-column:nth-child(14) { left: 70%; animation-delay: 1.7s; }
.matrix-column:nth-child(15) { left: 75%; animation-delay: 2.7s; }
.matrix-column:nth-child(16) { left: 80%; animation-delay: 0.2s; }
.matrix-column:nth-child(17) { left: 85%; animation-delay: 1.2s; }
.matrix-column:nth-child(18) { left: 90%; animation-delay: 2.2s; }
.matrix-column:nth-child(19) { left: 95%; animation-delay: 0.6s; }
.matrix-column:nth-child(20) { left: 100%; animation-delay: 1.6s; }

.grid-line.horizontal:nth-child(1) { top: 10%; }
.grid-line.horizontal:nth-child(2) { top: 20%; }
.grid-line.horizontal:nth-child(3) { top: 30%; }
.grid-line.horizontal:nth-child(4) { top: 40%; }
.grid-line.horizontal:nth-child(5) { top: 50%; }
.grid-line.horizontal:nth-child(6) { top: 60%; }
.grid-line.horizontal:nth-child(7) { top: 70%; }
.grid-line.horizontal:nth-child(8) { top: 80%; }
.grid-line.horizontal:nth-child(9) { top: 90%; }
.grid-line.horizontal:nth-child(10) { top: 100%; }

.grid-line.vertical:nth-child(11) { left: 10%; }
.grid-line.vertical:nth-child(12) { left: 20%; }
.grid-line.vertical:nth-child(13) { left: 30%; }
.grid-line.vertical:nth-child(14) { left: 40%; }
.grid-line.vertical:nth-child(15) { left: 50%; }
.grid-line.vertical:nth-child(16) { left: 60%; }
.grid-line.vertical:nth-child(17) { left: 70%; }
.grid-line.vertical:nth-child(18) { left: 80%; }
.grid-line.vertical:nth-child(19) { left: 90%; }
.grid-line.vertical:nth-child(20) { left: 100%; }

.btn-particles .particle:nth-child(1) { top: 20%; left: 20%; animation-delay: 0s; }
.btn-particles .particle:nth-child(2) { top: 30%; left: 70%; animation-delay: 0.3s; }
.btn-particles .particle:nth-child(3) { top: 60%; left: 30%; animation-delay: 0.6s; }
.btn-particles .particle:nth-child(4) { top: 70%; left: 80%; animation-delay: 0.9s; }
.btn-particles .particle:nth-child(5) { top: 40%; left: 50%; animation-delay: 1.2s; }
.btn-particles .particle:nth-child(6) { top: 80%; left: 60%; animation-delay: 1.5s; }

.ripple:nth-child(1) { animation-delay: 0s; }
.ripple:nth-child(2) { animation-delay: 0.8s; }
.ripple:nth-child(3) { animation-delay: 1.6s; }
.ripple:nth-child(4) { animation-delay: 2.4s; }
.ripple:nth-child(5) { animation-delay: 3.2s; }
.form-error {
  margin-bottom: 16px;
  color: var(--error-color);
  font-size: 13px;
  line-height: 1.4;
  background: rgba(255, 68, 68, 0.08);
  border: 1px solid rgba(255, 68, 68, 0.2);
  border-radius: 8px;
  padding: 10px 12px;
}
/* ========== 简洁浅黄色 + 全局去动画（注册页覆盖） ========== */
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
}

.register-page {
  background: linear-gradient(180deg, #FFF9E8 0%, #FFF3CF 100%) !important;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, "PingFang SC", "Microsoft YaHei", sans-serif !important;
}

/* 卡片容器更清晰 */
.register-container {
  background: #FFFFFF !important;
  backdrop-filter: none !important;
  border-radius: 16px !important;
  padding: 36px 28px !important;
  max-width: 460px !important;
  box-shadow: 0 12px 30px rgba(0,0,0,0.08) !important;
  border: 1px solid rgba(0,0,0,0.06) !important;
  animation: none !important;
}

/* 输入与按钮 */
.form-input {
  background: #FAFAFA !important;
  border: 1px solid rgba(0,0,0,0.14) !important;
  color: #1f1f1f !important;
}
.form-input:focus {
  border-color: var(--primary-color) !important;
  background: rgba(245,197,66,0.12) !important;
  box-shadow: 0 0 12px rgba(245,197,66,0.22) !important;
}
.register-btn {
  background: linear-gradient(135deg, #F5C542, #FFD46B) !important;
  color: #2B2B2B !important;
  box-shadow: none !important;
}
.register-btn:hover { transform: none !important; box-shadow: none !important; }

/* 彻底关闭动画效果 */
.matrix-rain,
.hologram-grid,
.floating-geometry,
.energy-ripples,
.btn-particles,
.input-scan-line,
.input-glow,
.energy-core,
.hologram-border {
  display: none !important;
}
.grid-line,
.matrix-column,
.core-ring,
.glitch-text::before,
.glitch-text::after,
.form-group,
.label-glow {
  animation: none !important;
  filter: none !important;
  text-shadow: none !important;
}

/* 链接颜色 */
.neon-link { color: #8C6A00 !important; text-shadow: none !important; }
.neon-link:hover { color: #C79300 !important; text-shadow: none !important; }

</style>