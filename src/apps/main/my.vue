<template>
  <div class="my-page">
    <!-- 科幻背景 -->
    <div class="sci-fi-bg">
      <div class="particle" v-for="n in 30" :key="n"></div>
    </div>

    <!-- 全息余额卡片 -->
    <div class="balance-card">
      <div class="hologram-border"></div>
      <div class="balance-content">
        <div class="balance-amount">{{ formatCurrency(balance) }} <span class="currency">U</span></div>
        <div class="balance-label">量子钱包余额</div>
      </div>
      <div class="user-avatar">
        <div class="avatar-ring"></div>
        <div class="default-avatar">{{ user.username?.charAt(0) }}</div>
      </div>
    </div>
    <button class="logout-btn" @click="handleLogout">退出登录</button>

    <!-- KPI数据面板 -->
    <div class="kpi-cards">
      <div class="kpi-card" v-for="(kpi, index) in kpiData" :key="index">
        <div class="kpi-glow"></div>
        <div class="kpi-value">{{ kpi.value }}</div>
        <div class="kpi-label">{{ kpi.label }}</div>
      </div>
    </div>

    <!-- 会员状态卡片 -->
    <div class="membership-card" :class="memberLevel">
      <div class="energy-border"></div>
      
      <!-- 普通用户升级提示 -->
      <template v-if="memberLevel === 'normal'">
        <div class="membership-header">
          <div class="status-icon">🔒</div>
          <div class="membership-info">
            <div class="membership-title">基础用户</div>
            <div class="membership-desc">解锁量子算力特权</div>
          </div>
        </div>
        <button class="quantum-upgrade-btn" @click="$router.push('/subscribe')">
          <span>量子升级</span>
        </button>
      </template>

      <!-- 订阅代理 -->
      <template v-else-if="memberLevel === 'member'">
        <div class="membership-header">
          <div class="status-icon member">💎</div>
          <div class="membership-info">
            <div class="membership-title">量子代理</div>
            <div class="membership-desc">享受完整算力权限</div>
          </div>
        </div>
        <div class="membership-badge">MEMBER</div>
      </template>

      <!-- VIP代理 -->
      <template v-else-if="memberLevel === 'vip'">
        <div class="membership-header">
          <div class="status-icon vip">🏆</div>
          <div class="membership-info">
            <div class="membership-title">量子VIP代理</div>
            <div class="membership-desc">至尊算力特权</div>
          </div>
        </div>
        <div class="membership-badge vip">VIP</div>
      </template>
    </div>

    <!-- 快捷操作面板 -->
    <div class="quick-actions">
      <div class="actions-title">量子操作中心</div>
      <div class="actions-grid">
        <div class="action-item" v-for="action in quickActions" :key="action.id" @click="handleAction(action)">
          <div class="action-icon">{{ action.icon }}</div>
          <div class="action-label">{{ action.label }}</div>
        </div>
      </div>
    </div>

    <!-- 邀请码面板 -->
    <div class="invite-section" v-if="inviteCode">
      <div class="invite-title">量子邀请码</div>
      <div class="invite-code">{{ inviteCode }}</div>
      <button class="quantum-copy-btn" @click="copyInviteCode">复制传送</button>
    </div>

    <!-- 活动记录 -->
    <div class="activity-section">
      <div class="section-title">量子活动记录</div>
      <div class="activity-list">
        <div class="activity-item" v-for="activity in recentActivities" :key="activity.id">
          <div class="activity-icon">{{ getActivityIcon(activity.type) }}</div>
          <div class="activity-content">
            <div class="activity-title">{{ activity.title }}</div>
            <div class="activity-time">{{ formatTime(activity.time) }}</div>
          </div>
          <div class="activity-amount" :class="activity.type">
            {{ activity.amount > 0 ? '+' : '' }}{{ activity.amount }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useUserStore } from '@/shared/stores/user'
import { useRouter } from 'vue-router'
import { useAuth } from '@/shared/composables/useAuth'

const router = useRouter()
const userStore = useUserStore()
const { logout } = useAuth()

// 用户数据
const user = ref({
  username: userStore.userInfo?.username || '用户123',
  avatar: ''
})

// 财务数据
const balance = ref(userStore.balance)
const accountBalance = ref(userStore.balance)
const aiPower = ref(userStore.aiPower)
const totalEarnings = ref(userStore.totalEarnings)
const inviteCode = ref(userStore.inviteCode)
const memberLevel = ref(userStore.memberLevel)
const adminUrl = import.meta.env.VITE_ADMIN_URL || '/admin'

// KPI数据
const kpiData = computed(() => [
  { value: `${formatCurrency(accountBalance.value)} U`, label: '账户余额' },
  { value: aiPower.value, label: 'AI算力' },
  { value: `${formatCurrency(totalEarnings.value)} U`, label: '总收益' }
])

// 快捷操作
const quickActions = ref([
  { id: 1, icon: '💸', label: '量子转账', route: '/transfer' },
  { id: 2, icon: '👥', label: '群聊通讯', route: '/group-chat' },
  { id: 3, icon: '📋', label: '制度规则', route: '/rules' },
  { id: 4, icon: '💎', label: '代理中心', route: '/subscribe' },
  { id: 5, icon: '🛠️', label: '管理后台', route: '/admin' }
])

// 最近活动
const recentActivities = ref([
  { id: 1, type: 'reward', title: '见点奖励', time: '2023-05-15 14:30', amount: 10 },
  { id: 2, type: 'transfer_out', title: '转账给用户456', time: '2023-05-14 10:15', amount: -50 },
  { id: 3, type: 'mining', title: 'AI矿机收益', time: '2023-05-13 00:00', amount: 28 },
  { id: 4, type: 'transfer_in', title: '用户789转账', time: '2023-05-12 16:45', amount: 100 }
])

// 处理快捷操作
const handleAction = (action: any) => {
  if (action.external || /^https?:\/\//.test(action.route)) {
    window.open(action.route, '_blank')
  } else {
    router.push(action.route)
  }
}

// 格式化货币
const formatCurrency = (amount: number) => {
  return amount.toFixed(2)
}

// 格式化时间
const formatTime = (time: string) => {
  return time
}

// 获取活动图标
const getActivityIcon = (type: string) => {
  const icons: Record<string, string> = {
    reward: '🎁',
    transfer_out: '📤',
    transfer_in: '📥',
    mining: '⛏️'
  }
  return icons[type] || '📋'
}

// 复制邀请码
const copyInviteCode = () => {
  navigator.clipboard.writeText(inviteCode.value).then(() => {
    alert(`邀请码 ${inviteCode.value} 已复制到剪贴板`)
  })
}

/** 退出登录 */
const handleLogout = async () => {
  try {
    await logout()
  } finally {
    try {
      await router.push('/login')
    } catch {
      router.push('/')
    }
  }
}
</script>

<style scoped>
.my-page {
  position: relative;
  padding: 20px 16px 80px;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);
  min-height: calc(100vh - 60px);
  overflow: hidden;
}

/* 科幻背景粒子 */
.sci-fi-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.particle {
  position: absolute;
  width: 2px;
  height: 2px;
  background: #00ffff;
  border-radius: 50%;
  animation: float 6s infinite linear;
  opacity: 0.6;
}

.particle:nth-child(odd) {
  background: #ff00ff;
  animation-duration: 8s;
}

.particle:nth-child(3n) {
  background: #ffff00;
  animation-duration: 10s;
}

@keyframes float {
  0% {
    transform: translateY(100vh) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.6;
  }
  90% {
    opacity: 0.6;
  }
  100% {
    transform: translateY(-100px) rotate(360deg);
    opacity: 0;
  }
}

/* 全息余额卡片 */
.balance-card {
  position: relative;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.1) 0%, rgba(255, 0, 255, 0.1) 100%);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 16px;
  padding: 24px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  backdrop-filter: blur(10px);
  z-index: 1;
  overflow: hidden;
}

.hologram-border {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 18px;
  background: conic-gradient(from 0deg, transparent, #00ffff, transparent, #ff00ff, transparent);
  animation: rotate 4s linear infinite;
  opacity: 0.5;
}

.balance-content {
  flex: 1;
}

.balance-amount {
  font-size: 28px;
  font-weight: bold;
  text-shadow: 0 0 10px #00ffff;
  margin-bottom: 4px;
}

.currency {
  color: #00ffff;
  font-size: 20px;
}

.balance-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.user-avatar {
  position: relative;
  width: 60px;
  height: 60px;
}

.avatar-ring {
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, #00ffff, #ff00ff, #ffff00, #00ffff);
  animation: rotate 3s linear infinite;
}

.default-avatar {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.2), rgba(255, 0, 255, 0.2));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
  border: 2px solid rgba(0, 255, 255, 0.5);
  z-index: 1;
}

/* KPI卡片 */
.kpi-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 24px;
  z-index: 1;
  position: relative;
}

.kpi-card {
  position: relative;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.05) 0%, rgba(255, 0, 255, 0.05) 100%);
  border: 1px solid rgba(0, 255, 255, 0.2);
  border-radius: 12px;
  padding: 16px 12px;
  text-align: center;
  backdrop-filter: blur(5px);
  overflow: hidden;
}

.kpi-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00ffff, transparent);
  animation: scan 2s infinite;
}

.kpi-value {
  font-size: 18px;
  font-weight: bold;
  color: #00ffff;
  margin-bottom: 4px;
  text-shadow: 0 0 5px #00ffff;
}

.kpi-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

/* 会员卡片 */
.membership-card {
  position: relative;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.1) 0%, rgba(255, 0, 255, 0.1) 100%);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 12px;
  padding: 20px 16px;
  backdrop-filter: blur(10px);
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 1;
  overflow: hidden;
}

.membership-card.member {
  border-color: rgba(102, 126, 234, 0.5);
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
}

.membership-card.vip {
  border-color: rgba(255, 193, 7, 0.5);
  background: linear-gradient(135deg, rgba(255, 193, 7, 0.1) 0%, rgba(255, 235, 59, 0.1) 100%);
}

.energy-border {
  position: absolute;
  top: -1px;
  left: -1px;
  right: -1px;
  bottom: -1px;
  border-radius: 13px;
  background: linear-gradient(45deg, #00ffff, transparent, #ff00ff, transparent);
  animation: energyFlow 3s infinite;
  opacity: 0.3;
}

.membership-header {
  display: flex;
  align-items: center;
}

.status-icon {
  font-size: 24px;
  margin-right: 12px;
  filter: drop-shadow(0 0 5px currentColor);
}

.status-icon.member {
  color: #667eea;
}

.status-icon.vip {
  color: #ffc107;
}

.membership-info {
  display: flex;
  flex-direction: column;
}

.membership-title {
  font-size: 16px;
  font-weight: bold;
  color: #fff;
  margin-bottom: 4px;
  text-shadow: 0 0 5px currentColor;
}

.membership-desc {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
}

.membership-badge {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  text-shadow: 0 0 5px rgba(0, 0, 0, 0.5);
}

.membership-badge.vip {
  background: linear-gradient(135deg, #ffc107, #ffeb3b);
  color: #333;
}

.quantum-upgrade-btn {
  background: linear-gradient(135deg, #ff6b6b, #ff8e8e);
  color: white;
  border: none;
  border-radius: 25px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quantum-upgrade-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(255, 107, 107, 0.5);
}

/* 快捷操作面板 */
.quick-actions {
  position: relative;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.05) 0%, rgba(255, 0, 255, 0.05) 100%);
  border: 1px solid rgba(0, 255, 255, 0.2);
  border-radius: 12px;
  padding: 20px 16px;
  backdrop-filter: blur(5px);
  margin-bottom: 24px;
  z-index: 1;
}

.actions-title {
  font-size: 16px;
  font-weight: bold;
  color: #00ffff;
  text-align: center;
  margin-bottom: 16px;
  text-shadow: 0 0 10px #00ffff;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  padding: 12px 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.action-item:hover {
  transform: translateY(-2px);
  background: rgba(0, 255, 255, 0.1);
}

.action-icon {
  font-size: 24px;
  margin-bottom: 8px;
  filter: drop-shadow(0 0 5px currentColor);
}

.action-label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  text-align: center;
}

/* 邀请码面板 */
.invite-section {
  position: relative;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.1) 0%, rgba(255, 0, 255, 0.1) 100%);
  border: 1px solid rgba(0, 255, 255, 0.3);
  border-radius: 12px;
  padding: 20px 16px;
  backdrop-filter: blur(10px);
  text-align: center;
  margin-bottom: 24px;
  z-index: 1;
}

.invite-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 12px;
  color: #00ffff;
  text-shadow: 0 0 10px #00ffff;
}

.invite-code {
  font-size: 20px;
  font-weight: bold;
  color: #ff00ff;
  text-shadow: 0 0 5px #ff00ff;
  margin-bottom: 16px;
  letter-spacing: 2px;
}

.quantum-copy-btn {
  background: linear-gradient(135deg, #00ffff, #0099cc);
  color: white;
  border: none;
  border-radius: 20px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quantum-copy-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.5);
}

/* 活动记录 */
.activity-section {
  position: relative;
  background: linear-gradient(135deg, rgba(0, 255, 255, 0.05) 0%, rgba(255, 0, 255, 0.05) 100%);
  border: 1px solid rgba(0, 255, 255, 0.2);
  border-radius: 12px;
  padding: 20px 16px;
  backdrop-filter: blur(5px);
  z-index: 1;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #00ffff;
  text-shadow: 0 0 10px #00ffff;
  margin-bottom: 16px;
}

.activity-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid rgba(0, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-item:hover {
  background: rgba(0, 255, 255, 0.05);
  border-radius: 8px;
}

.activity-icon {
  font-size: 20px;
  margin-right: 12px;
  filter: drop-shadow(0 0 5px currentColor);
}

.activity-content {
  flex: 1;
}

.activity-title {
  font-size: 14px;
  color: #fff;
  margin-bottom: 4px;
}

.activity-time {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.activity-amount {
  font-weight: bold;
  padding: 4px 8px;
  border-radius: 4px;
}

.reward {
  color: #4caf50;
}

.transfer_out {
  color: #f44336;
}

.transfer_in {
  color: #4caf50;
}

.mining {
  color: #2196f3;
}

/* 动画 */
@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes scan {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

@keyframes energyFlow {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .my-page {
    padding: 16px 12px 80px;
  }
  
  .balance-amount {
    font-size: 24px;
  }
  
  .kpi-cards {
    gap: 8px;
  }
  
  .actions-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
}
/* ========== 简洁浅黄色主题 + 去动画（我的页面覆盖） ========== */
.my-page {
  background: linear-gradient(180deg, #FFF9E8 0%, #FFF3CF 100%) !important;
  font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, "PingFang SC", "Microsoft YaHei", sans-serif !important;
}

/* 关闭全屏粒子与扫描等效果 */
.sci-fi-bg,
.particle,
.hologram-border,
.avatar-ring,
.kpi-glow {
  display: none !important;
}

.my-page,
.balance-card,
.kpi-card,
.membership-card,
.quick-actions,
.invite-section,
.activity-section {
  animation: none !important;
  filter: none !important;
  text-shadow: none !important;
}

/* 卡片统一为白底+柔和阴影+深色文本 */
.balance-card,
.kpi-card,
.membership-card,
.quick-actions,
.invite-section,
.activity-section {
  background: #FFFFFF !important;
  border: 1px solid rgba(0,0,0,0.08) !important;
  box-shadow: 0 8px 20px rgba(0,0,0,0.06) !important;
  color: #2B2B2B !important;
  backdrop-filter: none !important;
}

/* KPI 与标题文字 */
.kpi-value,
.actions-title,
.invite-title,
.section-title {
  color: #2B2B2B !important;
  text-shadow: none !important;
}

/* 金额与单位颜色 */
.balance-amount { color: #2B2B2B !important; text-shadow: none !important; }
.currency { color: #8C6A00 !important; }

/* 动作项 hover 更克制 */
.action-item:hover { transform: none !important; background: rgba(0,0,0,0.03) !important; }

/* 会员徽章与按钮配色趋于浅黄系 */
.membership-badge,
.membership-badge.vip,
.quantum-upgrade-btn,
.quantum-copy-btn {
  background: linear-gradient(135deg, #F5C542, #FFD46B) !important;
  color: #2B2B2B !important;
  box-shadow: none !important;
  border: none !important;
}
.quantum-upgrade-btn:hover,
.quantum-copy-btn:hover { transform: none !important; box-shadow: none !important; }

/* 细节文字颜色 */
.balance-label,
.kpi-label,
.activity-time,
.action-label {
  color: rgba(0,0,0,0.6) !important;
}

/* 活动条目 hover 关闭动画效果 */
.activity-item { border-bottom: 1px solid rgba(0,0,0,0.06) !important; }
.activity-item:hover { background: rgba(0,0,0,0.03) !important; border-radius: 8px !important; }

/* 关闭所有关键帧动画的影响 */
@keyframes float { from {opacity:1} to {opacity:1} }
@keyframes rotate { from {transform:none} to {transform:none} }
@keyframes scan { from {transform:none} to {transform:none} }
@keyframes energyFlow { from {transform:none} to {transform:none} }

/* 退出登录按钮样式（置于余额卡右上角） */
.logout-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid rgba(0,0,0,0.12);
  background: #FFC940;
  color: #1f1f1f;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  z-index: 2;
}
.logout-btn:active { transform: none; }

</style>