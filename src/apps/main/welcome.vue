<template>
  <div class="welcome-page">
    <!-- 星空背景 -->
    <div class="starfield">
      <div class="star" v-for="i in 100" :key="i"></div>
    </div>

    <!-- 全息扫描线 -->
    <div class="scan-lines">
      <div class="scan-line"></div>
      <div class="scan-line" style="animation-delay: 2s;"></div>
    </div>

    <!-- 主容器 -->
    <div class="welcome-container">
      <div class="welcome-header">
        <div class="logo">
          <!-- 能量环 -->
          <div class="energy-rings">
            <div class="energy-ring ring-1"></div>
            <div class="energy-ring ring-2"></div>
            <div class="energy-ring ring-3"></div>
          </div>
          <div class="logo-icon">🔷</div>
          <h1 class="logo-text">10ETC</h1>
        </div>
        <p class="subtitle">
          <span class="typing-text">快速赚币系统</span>
          <span class="cursor">|</span>
        </p>
      </div>

      <div class="welcome-content">
        <div class="feature-card" v-for="(feature, index) in features" :key="index" 
             :style="{ animationDelay: `${index * 0.2}s` }">
          <div class="card-glow"></div>
          <div class="card-content">
            <div class="feature-icon-container">
              <i class="feature-icon">{{ feature.icon }}</i>
              <div class="icon-pulse"></div>
            </div>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.description }}</p>
          </div>
          <div class="card-border"></div>
        </div>
      </div>

      <div class="welcome-actions">
        <button class="primary-btn" @click="handleRegister">
          <span class="btn-text">立即注册</span>
          <div class="btn-energy"></div>
          <div class="btn-particles"></div>
        </button>
        <button class="secondary-btn" @click="handleLogin">
          <span class="btn-text">已有账户？登录</span>
          <div class="btn-glow"></div>
        </button>
      </div>

      <div class="welcome-footer">
        <p class="footer-text">
          <span class="glitch" data-text="加入我们，开启您的财富增长之旅">
            加入我们，开启您的财富增长之旅
          </span>
        </p>
      </div>
    </div>

    <!-- 增强粒子系统 -->
    <div class="particle-system">
      <div class="particle" v-for="i in 50" :key="i"></div>
    </div>

    <!-- 几何装饰 -->
    <div class="geometric-shapes">
      <div class="shape triangle"></div>
      <div class="shape hexagon"></div>
      <div class="shape circle"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 功能特性数据
const features = ref([
  {
    icon: '💎',
    title: '订阅代理',
    description: '支付30U即可成为订阅代理，获得邀请码，开启收益之路'
  },
  {
    icon: '👥',
    title: '邀请奖励',
    description: '邀请好友加入系统，享受见点奖和平级见点奖收益'
  },
  {
    icon: '⛏️',
    title: 'AI矿机',
    description: '基于AI算力的挖矿系统，每日释放收益，最高2.0%/天'
  },
  {
    icon: '📈',
    title: '走1留2',
    description: '独特的紧缩机制，形成扁平化无限裂变结构'
  }
])

// 处理注册按钮点击
const handleRegister = () => {
  // 添加粒子爆发效果
  createParticleExplosion()
  setTimeout(() => {
    router.push('/register')
  }, 300)
}

// 处理登录按钮点击
const handleLogin = () => {
  router.push('/login')
}

// 创建粒子爆发效果
const createParticleExplosion = () => {
  // 这里可以添加更复杂的粒子效果逻辑
  console.log('Particle explosion triggered!')
}

// 组件挂载时的初始化
onMounted(() => {
  // 可以添加页面加载动画逻辑
  console.log('Welcome page mounted with sci-fi effects!')
})
</script>

<style scoped>
/* CSS变量定义 */
:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --accent-color: #00d4ff;
  --glow-color: rgba(0, 212, 255, 0.5);
  --text-primary: #ffffff;
  --text-secondary: rgba(255, 255, 255, 0.8);
  --text-muted: rgba(255, 255, 255, 0.6);
}

/* 主页面容器 */
.welcome-page {
  min-height: 100vh;
  /* 浅黄色背景 */
  background: linear-gradient(180deg, #fff7da 0%, #fff1bd 50%, #ffeaa3 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  font-family: 'Arial', sans-serif;
}

/* 星空背景 */
.starfield {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.star {
  position: absolute;
  width: 2px;
  height: 2px;
  background: white;
  border-radius: 50%;
  animation: twinkle 3s infinite;
}

.star:nth-child(odd) {
  animation-delay: 1s;
}

.star:nth-child(3n) {
  animation-delay: 2s;
}

/* 全息扫描线 */
.scan-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  pointer-events: none;
}

.scan-line {
  position: absolute;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--accent-color), transparent);
  animation: scan 4s infinite;
  opacity: 0.7;
}

/* 主容器 */
.welcome-container {
  background: rgba(255, 255, 255, 0.65);
  backdrop-filter: blur(12px);
  border-radius: 24px;
  padding: 50px 40px;
  width: 100%;
  max-width: 600px;
  box-shadow: 
    0 8px 24px rgba(0, 0, 0, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
  border: 1px solid rgba(0, 0, 0, 0.06);
  position: relative;
  z-index: 10;
  text-align: center;
  animation: containerFadeIn 1s ease-out;
}

.welcome-container::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(45deg, var(--primary-color), var(--accent-color), var(--secondary-color));
  border-radius: 26px;
  z-index: -1;
  opacity: 0.3;
  animation: borderGlow 3s infinite;
}

/* Logo区域 */
.welcome-header {
  margin-bottom: 50px;
  position: relative;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  position: relative;
}

/* 能量环 */
.energy-rings {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.energy-ring {
  position: absolute;
  border: 2px solid var(--accent-color);
  border-radius: 50%;
  opacity: 0.6;
}

.ring-1 {
  width: 80px;
  height: 80px;
  animation: rotate 10s linear infinite;
}

.ring-2 {
  width: 100px;
  height: 100px;
  animation: rotate 15s linear infinite reverse;
  border-color: var(--primary-color);
}

.ring-3 {
  width: 120px;
  height: 120px;
  animation: rotate 20s linear infinite;
  border-color: var(--secondary-color);
}

.logo-icon {
  font-size: 60px;
  margin-right: 15px;
  animation: logoFloat 3s ease-in-out infinite;
  filter: drop-shadow(0 0 20px var(--glow-color));
  z-index: 5;
  position: relative;
}

.logo-text {
  font-size: 42px;
  font-weight: bold;
  background: linear-gradient(135deg, var(--primary-color), var(--accent-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: textGlow 2s ease-in-out infinite alternate;
  text-shadow: 0 0 30px rgba(102, 126, 234, 0.5);
}

/* 打字机效果 */
.subtitle {
  color: var(--text-secondary);
  font-size: 20px;
  margin-top: 15px;
  position: relative;
}

.typing-text {
  display: inline-block;
  animation: typewriter 3s steps(6) 1s both;
  overflow: hidden;
  white-space: nowrap;
  border-right: 2px solid var(--accent-color);
}

.cursor {
  animation: blink 1s infinite;
  color: var(--accent-color);
}

/* 功能卡片区域 */
.welcome-content {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 25px;
  margin-bottom: 50px;
}

.feature-card {
  position: relative;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 25px;
  transition: all 0.4s ease;
  animation: cardSlideIn 0.8s ease-out both;
  overflow: hidden;
}

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transition: left 0.5s;
}

.feature-card:hover::before {
  left: 100%;
}

.feature-card:hover {
  transform: translateY(-10px) rotateX(5deg);
  box-shadow: 
    0 20px 40px rgba(0, 0, 0, 0.3),
    0 0 20px var(--glow-color);
}

.card-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
  border-radius: 18px;
  opacity: 0;
  transition: opacity 0.3s;
  z-index: -1;
}

.feature-card:hover .card-glow {
  opacity: 0.3;
}

.card-content {
  position: relative;
  z-index: 2;
}

.feature-icon-container {
  position: relative;
  display: inline-block;
  margin-bottom: 15px;
}

.feature-icon {
  font-size: 36px;
  display: block;
  animation: iconFloat 2s ease-in-out infinite;
}

.icon-pulse {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  border: 2px solid var(--accent-color);
  border-radius: 50%;
  animation: pulse 2s infinite;
  opacity: 0.5;
}

.feature-card h3 {
  color: var(--text-primary);
  font-size: 18px;
  margin-bottom: 10px;
  font-weight: bold;
}

.feature-card p {
  color: var(--text-muted);
  font-size: 14px;
  line-height: 1.6;
}

/* 按钮区域 */
.welcome-actions {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 40px;
}

.primary-btn {
  position: relative;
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
}

.primary-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.btn-energy {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s;
}

.primary-btn:hover .btn-energy {
  left: 100%;
}

.btn-text {
  position: relative;
  z-index: 2;
}

.secondary-btn {
  position: relative;
  padding: 18px 30px;
  background: transparent;
  color: var(--text-secondary);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  font-size: 18px;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
}

.secondary-btn:hover {
  border-color: var(--accent-color);
  color: var(--accent-color);
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);
}

.btn-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 212, 255, 0.1);
  opacity: 0;
  transition: opacity 0.3s;
}

.secondary-btn:hover .btn-glow {
  opacity: 1;
}

/* 页脚 */
.welcome-footer {
  color: var(--text-muted);
  font-size: 16px;
}

.glitch {
  position: relative;
  display: inline-block;
}

.glitch::before,
.glitch::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.glitch::before {
  animation: glitch-1 2s infinite;
  color: #ff0040;
  z-index: -1;
}

.glitch::after {
  animation: glitch-2 2s infinite;
  color: #00ffff;
  z-index: -2;
}

/* 粒子系统 */
.particle-system {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 3;
  pointer-events: none;
}

.particle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: var(--accent-color);
  border-radius: 50%;
  animation: particleFloat 20s infinite linear;
  opacity: 0.7;
}

/* 几何装饰 */
.geometric-shapes {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.shape {
  position: absolute;
  opacity: 0.1;
  animation: shapeFloat 15s infinite ease-in-out;
}

.triangle {
  width: 0;
  height: 0;
  border-left: 20px solid transparent;
  border-right: 20px solid transparent;
  border-bottom: 35px solid var(--accent-color);
  top: 20%;
  left: 10%;
}

.hexagon {
  width: 30px;
  height: 17px;
  background: var(--primary-color);
  position: relative;
  top: 60%;
  right: 10%;
}

.hexagon:before,
.hexagon:after {
  content: "";
  position: absolute;
  width: 0;
  border-left: 15px solid transparent;
  border-right: 15px solid transparent;
}

.hexagon:before {
  bottom: 100%;
  border-bottom: 8.5px solid var(--primary-color);
}

.hexagon:after {
  top: 100%;
  border-top: 8.5px solid var(--primary-color);
}

.circle {
  width: 25px;
  height: 25px;
  border: 2px solid var(--secondary-color);
  border-radius: 50%;
  top: 30%;
  right: 15%;
}

/* 动画关键帧 */
@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

@keyframes scan {
  0% { top: -2px; }
  100% { top: 100%; }
}

@keyframes containerFadeIn {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes borderGlow {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.6; }
}

@keyframes rotate {
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}

@keyframes logoFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

@keyframes textGlow {
  0% { text-shadow: 0 0 20px rgba(102, 126, 234, 0.5); }
  100% { text-shadow: 0 0 30px rgba(102, 126, 234, 0.8); }
}

@keyframes typewriter {
  0% { width: 0; }
  100% { width: 100%; }
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}

@keyframes cardSlideIn {
  0% {
    opacity: 0;
    transform: translateY(50px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes iconFloat {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
}

@keyframes pulse {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.5;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 0.8;
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.5;
  }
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

@keyframes particleFloat {
  0% {
    transform: translate(0, 100vh) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translate(100px, -100px) rotate(360deg);
    opacity: 0;
  }
}

@keyframes shapeFloat {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .welcome-container {
    padding: 40px 30px;
    margin: 20px;
    max-width: 90%;
  }
  
  .logo-text {
    font-size: 32px;
  }
  
  .welcome-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .energy-ring {
    display: none;
  }
  
  .welcome-actions {
    gap: 12px;
  }
  
  .primary-btn,
  .secondary-btn {
    padding: 16px 24px;
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .welcome-container {
    padding: 30px 20px;
  }
  
  .logo-icon {
    font-size: 48px;
  }
  
  .logo-text {
    font-size: 28px;
  }
  
  .feature-card {
    padding: 20px;
  }
  
  .geometric-shapes {
    display: none;
  }
}

/* 动态星空生成 */
.star:nth-child(1) { top: 20%; left: 20%; animation-delay: 0s; }
.star:nth-child(2) { top: 80%; left: 90%; animation-delay: 1s; }
.star:nth-child(3) { top: 30%; left: 70%; animation-delay: 2s; }
.star:nth-child(4) { top: 70%; left: 40%; animation-delay: 0.5s; }
.star:nth-child(5) { top: 10%; left: 60%; animation-delay: 1.5s; }
.star:nth-child(6) { top: 90%; left: 10%; animation-delay: 2.5s; }
.star:nth-child(7) { top: 50%; left: 30%; animation-delay: 0.8s; }
.star:nth-child(8) { top: 40%; left: 80%; animation-delay: 1.8s; }
.star:nth-child(9) { top: 60%; left: 50%; animation-delay: 0.3s; }
.star:nth-child(10) { top: 25%; left: 85%; animation-delay: 2.2s; }

/* 动态粒子生成 */
.particle:nth-child(odd) {
  animation-duration: 15s;
  background: var(--primary-color);
}

.particle:nth-child(even) {
  animation-duration: 20s;
  background: var(--accent-color);
}

.particle:nth-child(3n) {
  animation-duration: 25s;
  background: var(--secondary-color);
}
</style>