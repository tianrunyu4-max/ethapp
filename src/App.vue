<template>
  <div id="app">
    <router-view />
    <!-- 科幻风格底部导航栏 -->
    <nav class="quantum-nav" v-if="$route.meta.showNav !== false">
      <div class="nav-background">
        <div class="nav-glow"></div>
        <div class="nav-scanner"></div>
      </div>
      
      <router-link to="/group-chat" class="nav-item" active-class="active">
        <div class="nav-ripple"></div>
        <i class="nav-icon">👥</i>
        <span class="nav-label">社群</span>
        <div class="nav-energy"></div>
      </router-link>
      
      <router-link to="/transfer" class="nav-item" active-class="active">
        <div class="nav-ripple"></div>
        <i class="nav-icon">💰</i>
        <span class="nav-label">明细</span>
        <div class="nav-energy"></div>
      </router-link>
      
      <router-link to="/mining" class="nav-item" active-class="active">
        <div class="nav-ripple"></div>
        <i class="nav-icon">⛏️</i>
        <span class="nav-label">AI</span>
        <div class="nav-energy"></div>
      </router-link>
      
      <router-link to="/subscribe" class="nav-item member-nav" active-class="active">
        <div class="nav-ripple member"></div>
        <div class="member-glow"></div>
        <i class="nav-icon">💎</i>
        <span class="nav-label">代理</span>
        <div class="nav-energy member"></div>
      </router-link>
      
      <router-link to="/my" class="nav-item" active-class="active">
        <div class="nav-ripple"></div>
        <i class="nav-icon">👤</i>
        <span class="nav-label">我的</span>
        <div class="nav-energy"></div>
      </router-link>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useUserStore } from '@/shared/stores/user'
import { supabase } from '@/shared/services/supabase'

// 应用根组件
const userStore = useUserStore()

// 监听认证状态变化
onMounted(async () => {
  // 检查当前用户状态
  try {
    const { data } = await supabase.auth.getSession()
    
    if (data.session?.user) {
      // 如果用户已登录，获取用户信息
      await fetchUserInfo(data.session.user.id)
    }
  } catch (error) {
    console.error('Failed to get session:', error)
  }
  
  // 监听认证状态变化
  supabase.auth.onAuthStateChange(async (_event, session) => {
    if (session?.user) {
      await fetchUserInfo(session.user.id)
    } else {
      userStore.resetUser()
    }
  })
})

// 获取用户信息
const fetchUserInfo = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('username, member_level, balance_u, ai_power, invite_code, direct_referrals')
      .eq('id', userId)
      .single()
    
    if (!error && data) {
      userStore.setUserInfo({
        id: userId,
        username: data.username
      })
      
      userStore.setFinanceInfo({
        balance: data.balance_u || 0,
        aiPower: data.ai_power || 0,
        totalEarnings: 0 // 需要从earnings表计算
      })
      
      userStore.setNetworkInfo({
        memberLevel: data.member_level || 'normal',
        directReferrals: data.direct_referrals || 0,
        inviteCode: data.invite_code || ''
      })
    }
  } catch (error) {
    console.error('Failed to fetch user info:', error)
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: #000;
  min-height: 100vh;
}

/* 科幻风格底部导航栏 */
.quantum-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.9) 0%, rgba(26, 26, 46, 0.9) 100%);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(0, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: space-around;
  z-index: 1000;
  overflow: hidden;
}

.nav-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.nav-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00ffff, transparent);
  animation: navGlow 3s infinite;
}

.nav-scanner {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(0, 255, 255, 0.1), transparent);
  animation: navScan 4s infinite;
}

.nav-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  text-decoration: none;
  color: rgba(255, 255, 255, 0.6);
  transition: all 0.3s ease;
  border-radius: 8px;
  overflow: hidden;
  min-width: 50px;
}

.nav-item:hover {
  color: #00ffff;
  transform: translateY(-2px);
}

.nav-item.active {
  color: #00ffff;
  text-shadow: 0 0 10px #00ffff;
}

.nav-item.active .nav-icon {
  filter: drop-shadow(0 0 8px #00ffff);
}

.nav-ripple {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 8px;
  background: radial-gradient(circle, rgba(0, 255, 255, 0.1) 0%, transparent 70%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.nav-item:hover .nav-ripple {
  opacity: 1;
}

.nav-item.active .nav-ripple {
  opacity: 1;
  background: radial-gradient(circle, rgba(0, 255, 255, 0.2) 0%, transparent 70%);
}

.nav-icon {
  font-size: 20px;
  margin-bottom: 2px;
  transition: all 0.3s ease;
}

.nav-label {
  font-size: 10px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.nav-energy {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 2px;
  height: 0;
  background: linear-gradient(180deg, #00ffff, transparent);
  transform: translateX(-50%);
  transition: height 0.3s ease;
}

.nav-item.active .nav-energy {
  height: 20px;
}

/* 会员导航特殊样式 */
.member-nav {
  position: relative;
}

.member-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 10px;
  background: linear-gradient(45deg, #ff00ff, #00ffff, #ffff00, #ff00ff);
  animation: memberGlow 3s linear infinite;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.member-nav:hover .member-glow,
.member-nav.active .member-glow {
  opacity: 0.3;
}

.nav-ripple.member {
  background: radial-gradient(circle, rgba(255, 0, 255, 0.1) 0%, transparent 70%);
}

.nav-item.active .nav-ripple.member {
  background: radial-gradient(circle, rgba(255, 0, 255, 0.2) 0%, transparent 70%);
}

.nav-energy.member {
  background: linear-gradient(180deg, #ff00ff, transparent);
}

.member-nav:hover {
  color: #ff00ff;
}

.member-nav.active {
  color: #ff00ff;
  text-shadow: 0 0 10px #ff00ff;
}

.member-nav.active .nav-icon {
  filter: drop-shadow(0 0 8px #ff00ff);
}

/* 动画定义 */
@keyframes navGlow {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 1;
  }
}

@keyframes navScan {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

@keyframes memberGlow {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* 响应式设计 */
@media (max-width: 480px) {
  .quantum-nav {
    height: 55px;
  }
  
  .nav-icon {
    font-size: 18px;
  }
  
  .nav-label {
    font-size: 9px;
  }
  
  .nav-item {
    padding: 6px 8px;
    min-width: 45px;
  }
}
/* ========== 底部栏覆盖：放大更清晰 + 去动画发光 + 浅黄色主题 ========== */
.quantum-nav {
  height: 64px !important;
  background: #FFF3CF !important; /* 浅黄色 */
  border-top: 1px solid rgba(0,0,0,0.08) !important;
  backdrop-filter: none !important;
}

.quantum-nav * {
  animation: none !important;
  transition: none !important;
  text-shadow: none !important;
  filter: none !important;
}

.nav-background,
.nav-glow,
.nav-scanner,
.nav-ripple,
.nav-energy,
.member-glow {
  display: none !important; /* 去掉发光/扫描/能量/水波等装饰 */
}

.nav-item {
  color: #333 !important;            /* 深色文本提高对比 */
  padding: 10px 14px !important;
  min-width: 56px !important;
  transform: none !important;        /* 去悬浮上移 */
}

.nav-item:hover,
.nav-item.active,
.member-nav:hover,
.member-nav.active {
  color: #333 !important;            /* 取消激活色高亮 */
}

.nav-icon {
  font-size: 24px !important;        /* 图标更大 */
  margin-bottom: 4px !important;
}

.nav-label {
  font-size: 14px !important;        /* 文字更大更清晰 */
  font-weight: 600 !important;
  letter-spacing: 0.2px !important;
}

/* 小屏优化 */
@media (max-width: 480px) {
  .quantum-nav { height: 60px !important; }
  .nav-icon { font-size: 22px !important; }
  .nav-label { font-size: 13px !important; }
}
</style>