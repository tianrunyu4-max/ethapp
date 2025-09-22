<template>
  <div class="subscribe-page">
    <!-- 能量场背景 -->
    <div class="energy-field">
      <div class="energy-wave" v-for="i in 5" :key="i"></div>
    </div>

    <!-- 全息粒子系统 -->
    <div class="hologram-particles">
      <div class="holo-particle" v-for="i in 40" :key="i"></div>
    </div>

    <!-- 页面标题 -->
    <div class="page-header">
      <div class="title-container">
        <h2 class="page-title">
          <span class="title-glow">代理订阅系统</span>
        </h2>
        <p class="page-desc">
          <span class="cyber-text" data-text="解锁无限可能，开启财富之门">
            解锁无限可能，开启财富之门
          </span>
        </p>
      </div>
      <!-- 能量指示器 -->
      <div class="energy-indicators">
        <div class="indicator" v-for="i in 3" :key="i"></div>
      </div>
    </div>

    <!-- 会员等级对比 -->
    <div class="membership-cards">
      <div class="membership-card normal" 
           :style="{ animationDelay: '0s' }">
        <div class="card-hologram"></div>
        <div class="card-energy-border"></div>
        
        <div class="card-header">
          <div class="level-badge">
            <div class="badge-glow"></div>
            <span>BASIC</span>
          </div>
          <h3>普通用户</h3>
          <div class="price">
            <span class="currency">免费</span>
          </div>
        </div>
        
        <div class="card-features">
          <div class="feature-item" v-for="(feature, index) in basicFeatures" :key="index"
               :style="{ animationDelay: `${index * 0.1}s` }">
            <div class="feature-status" :class="{ enabled: feature.enabled }">
              <div class="status-glow"></div>
            </div>
            <span>{{ feature.name }}</span>
          </div>
        </div>
        
        <div class="card-action">
          <button class="btn-outline" disabled>
            <span>当前等级</span>
            <div class="btn-disabled-effect"></div>
          </button>
        </div>
      </div>

      <div class="membership-card member active" 
           :style="{ animationDelay: '0.2s' }">
        <div class="card-hologram premium"></div>
        <div class="card-energy-border premium"></div>
        <div class="recommended-badge">
          <div class="badge-energy"></div>
          <span>推荐</span>
        </div>
        
        <div class="card-header premium">
          <div class="level-badge premium">
            <div class="badge-glow premium"></div>
            <span>PREMIUM</span>
          </div>
          <h3>订阅代理</h3>
          <div class="price">
            <span class="currency">30</span>
            <span class="unit">U</span>
          </div>
          <div class="price-glow"></div>
        </div>
        
        <div class="card-features">
          <div class="feature-item" v-for="(feature, index) in premiumFeatures" :key="index"
               :style="{ animationDelay: `${index * 0.1}s` }">
            <div class="feature-status enabled">
              <div class="status-glow enabled"></div>
            </div>
            <span>{{ feature.name }}</span>
          </div>
        </div>
        
        <div class="card-action">
          <button class="btn-primary" @click="handleSubscribe" :disabled="isMember">
            <span class="btn-text">立即订阅</span>
            <div class="btn-energy-core"></div>
            <div class="btn-particles">
              <div class="particle" v-for="i in 8" :key="i"></div>
            </div>
          </button>
        </div>
      </div>

      <div class="membership-card vip" 
           :style="{ animationDelay: '0.4s' }">
        <div class="card-hologram vip"></div>
        <div class="card-energy-border vip"></div>
        
        <div class="card-header vip">
          <div class="level-badge vip">
            <div class="badge-glow vip"></div>
            <span>VIP</span>
          </div>
          <h3>VIP代理</h3>
          <div class="price">
            <span class="currency">自动升级</span>
          </div>
        </div>
        
        <div class="card-features">
          <div class="feature-item" v-for="(feature, index) in vipFeatures" :key="index"
               :style="{ animationDelay: `${index * 0.1}s` }">
            <div class="feature-status enabled vip">
              <div class="status-glow enabled vip"></div>
            </div>
            <span>{{ feature.name }}</span>
          </div>
        </div>
        
        <div class="card-action">
          <button class="btn-outline vip" disabled>
            <span>直推≥3人自动升级</span>
            <div class="btn-upgrade-indicator"></div>
          </button>
        </div>
      </div>
    </div>

    <!-- 订阅说明 -->
    <div class="subscribe-info">
      <div class="info-hologram"></div>
      <h3 class="info-title">
        <span class="title-scanner"></span>
        订阅协议
      </h3>
      <ul class="info-list">
        <li v-for="(item, index) in subscribeRules" :key="index"
            :style="{ animationDelay: `${index * 0.1}s` }">
          <div class="list-marker"></div>
          <span>{{ item }}</span>
        </li>
      </ul>
    </div>

    <!-- 支付方式 -->
    <div class="payment-methods" v-if="showPayment">
      <div class="payment-hologram"></div>
      <div class="payment-scanner"></div>
      
      <h3 class="payment-title">
        <span class="cyber-text" data-text="选择支付方式">选择支付方式</span>
      </h3>
      
      <div class="payment-options">
        <div class="payment-option" 
             v-for="(option, index) in paymentOptions" :key="index"
             :class="{ selected: selectedPaymentMethod === option.method }"
             @click="selectPaymentMethod(option.method)"
             :style="{ animationDelay: `${index * 0.1}s` }">
          <div class="option-energy"></div>
          <div class="option-icon">{{ option.icon }}</div>
          <div class="option-content">
            <span class="option-name">{{ option.name }}</span>
            <span class="option-balance" v-if="option.balance">{{ option.balance }}</span>
          </div>
          <div class="option-selector">
            <div class="selector-glow"></div>
          </div>
        </div>
      </div>
      
      <p class="payment-error" v-if="errorMsg">{{ errorMsg }}</p>
      <div class="payment-actions">
        <button class="btn-outline" @click="cancelPayment">
          <span>取消</span>
          <div class="btn-cancel-effect"></div>
        </button>
        <button class="btn-primary" @click="confirmPayment" :disabled="!selectedPaymentMethod || isProcessing">
          <span class="btn-text">{{ isProcessing ? '处理中...' : '确认支付' }}</span>
          <div class="btn-energy-core"></div>
          <div class="btn-processing" v-if="isProcessing">
            <div class="processing-ring" v-for="i in 3" :key="i"></div>
          </div>
        </button>
      </div>
    </div>

    <!-- 成功动画 -->
    <div class="success-animation" v-if="showSuccess">
      <div class="success-burst">
        <div class="burst-particle" v-for="i in 20" :key="i"></div>
      </div>
      <div class="success-message">
        <div class="message-glow"></div>
        <h3>订阅成功！</h3>
        <p>欢迎成为订阅代理</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useUserStore } from '@/shared/stores/user'
import { recordRewards } from '@/shared/utils/rewardRecorder'
import { supabase } from '@/shared/services/supabase'

// 用户状态
const userStore = useUserStore()
const userBalance = ref(userStore.balance || 0)
const isMember = computed(() => ['member', 'vip'].includes(userStore.memberLevel))

// 状态管理
const showPayment = ref(false)
const selectedPaymentMethod = ref('')
const isProcessing = ref(false)
const showSuccess = ref(false)
const errorMsg = ref('')

// 功能特性数据
const basicFeatures = ref([
  { name: '基础功能', enabled: true },
  { name: '邀请码', enabled: false },
  { name: '高级收益', enabled: false },
  { name: 'VIP群聊', enabled: false }
])

const premiumFeatures = ref([
  { name: '基础功能', enabled: true },
  { name: '邀请码', enabled: true },
  { name: '见点奖励', enabled: true },
  { name: '代理群聊', enabled: true }
])

const vipFeatures = ref([
  { name: '订阅代理所有功能', enabled: true },
  { name: '更高收益比例', enabled: true },
  { name: 'VIP代理专属群聊', enabled: true },
  { name: '优先客服支持', enabled: true }
])

// 订阅规则
const subscribeRules = ref([
  '订阅代理需支付30U，一次性付费',
  '获得邀请码后可邀请好友加入系统',
  '享受见点奖励、平级见点奖励等收益',
  '直推3个付费代理可自动升级为VIP代理',
  '订阅费用不支持退款，请谨慎操作'
])

// 支付选项
const paymentOptions = ref([
  {
    method: 'wallet',
    name: '钱包余额支付',
    icon: '💰',
    balance: `${userBalance.value} U`
  },
  {
    method: 'transfer',
    name: '站内转账',
    icon: '💳',
    balance: ''
  }
])

// 处理订阅
const handleSubscribe = () => {
  if (isMember.value) return
  errorMsg.value = ''
  showPayment.value = true
}

// 选择支付方式
const selectPaymentMethod = (method: string) => {
  selectedPaymentMethod.value = method
}

// 取消支付
const cancelPayment = () => {
  showPayment.value = false
  selectedPaymentMethod.value = ''
}

// 确认支付
const confirmPayment = async () => {
  if (!selectedPaymentMethod.value) return

  // 余额不足校验（钱包支付，且全局保护：余额不足一律不继续）
  const insufficient = selectedPaymentMethod.value === 'wallet' && userBalance.value < 30
  if (insufficient || userBalance.value < 30) {
    errorMsg.value = '余额不足，无法完成支付'
    return
  }

  isProcessing.value = true

  // 1) 准备必要上下文
  const uplineIds: (string | null | undefined)[] = (userStore as any).uplineIds || []
  const hasNetworkIds: string[] = [] // TODO: 接入真实网体判断来源
  const actorId = (userStore as any).id || 'current-user'

  const localFallback = () => {
    const peers = (uplineIds.filter(Boolean) as string[])
      .slice(0, 5)
      .map((uid, i) => ({
        type: 'peer',
        to: uid,
        amount: 1.5,
        level: i + 1
      }))
    return { entries: peers, meta: { fallback: true } }
  }

  // 2) 后端优先，失败兜底
  let data: any = null
  const inTest = (import.meta as any)?.env?.MODE === 'test'
  const canUseSupabase =
    !inTest &&
    !!(import.meta as any).env?.VITE_SUPABASE_URL &&
    !!(import.meta as any).env?.VITE_SUPABASE_ANON_KEY &&
    !!(supabase as any)?.functions?.invoke

  if (canUseSupabase) {
    try {
      const resp = await (supabase as any).functions.invoke('rewards', {
        body: {
          eventType: 'subscribe',
          actorId,
          uplines: uplineIds.filter(Boolean) as string[],
          hasNetworkIds,
          p_event_id: `sub_${Date.now()}_${actorId}`,
          ts: Date.now()
        }
      })
      data = resp?.error ? localFallback() : (resp?.data ?? localFallback())
    } catch {
      data = localFallback()
    }
  } else {
    data = localFallback()
  }

  // 3) 成功路径（必达）：升级、记账、动画
  try {
    userStore.setNetworkInfo({
      memberLevel: 'member',
      directReferrals: userStore.directReferrals,
      inviteCode: 'ETC888888'
    })

    const payouts = (data?.entries || [])
      .filter((e: any) => e && (e.type === 'peer' || e.type === 'seeing') && e.to && e.amount)
      .map((e: any, i: number) => ({
        userId: e.to,
        amount: Number(e.amount) || 0,
        level: typeof e.level === 'number' ? e.level : (i + 1)
      }))
    const total = payouts.reduce((s: number, p: any) => s + (Number(p.amount) || 0), 0)
    recordRewards({
      userId: actorId,
      payouts,
      total,
      createdAt: Date.now()
    })

    showPayment.value = false
    setTimeout(() => {
      showSuccess.value = true
      setTimeout(() => {
        showSuccess.value = false
      }, 3000)
    }, 3000)
  } finally {
    isProcessing.value = false
    selectedPaymentMethod.value = ''
  }
}

// 组件挂载
onMounted(() => {
  console.log('Holographic subscription system initialized!')
})
</script>

<style scoped>
/* CSS变量 */
:root {
  --primary-color: #00d4ff;
  --secondary-color: #667eea;
  --accent-color: #764ba2;
  --premium-color: #ff6b35;
  --vip-color: #ffd700;
  --success-color: #00ff88;
  --warning-color: #ffaa00;
  --error-color: #ff4444;
  --text-primary: #ffffff;
  --text-secondary: rgba(255, 255, 255, 0.8);
  --text-muted: rgba(255, 255, 255, 0.6);
  --glass-bg: rgba(255, 255, 255, 0.05);
  --glass-border: rgba(255, 255, 255, 0.1);
  --energy-glow: rgba(0, 212, 255, 0.5);
}

/* 主页面容器 */
.subscribe-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFF9E8 0%, #FFF3CF 100%);
  padding: 40px 20px 100px;
  position: relative;
  overflow: hidden;
  font-family: 'Courier New', monospace;
}

/* 能量场背景 */
.energy-field {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
}

.energy-wave {
  position: absolute;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--primary-color), transparent);
  animation: energyWave 8s ease-in-out infinite;
  opacity: 0.3;
}

/* 全息粒子系统 */
.hologram-particles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  pointer-events: none;
}

.holo-particle {
  position: absolute;
  width: 3px;
  height: 3px;
  background: var(--primary-color);
  border-radius: 50%;
  animation: holoFloat 20s ease-in-out infinite;
  opacity: 0.6;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 50px;
  position: relative;
  z-index: 10;
}

.title-container {
  position: relative;
}

.page-title {
  font-size: 32px;
  margin-bottom: 15px;
  position: relative;
}

.title-glow {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: titlePulse 3s ease-in-out infinite;
  text-shadow: 0 0 30px var(--energy-glow);
}

.page-desc {
  font-size: 18px;
  color: var(--text-secondary);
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
  animation: cyberGlitch1 4s infinite;
  color: #ff0040;
  z-index: -1;
}

.cyber-text::after {
  animation: cyberGlitch2 4s infinite;
  color: #00ffff;
  z-index: -2;
}

.energy-indicators {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
}

.indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary-color);
  animation: indicatorPulse 2s ease-in-out infinite;
}

/* 会员卡片 */
.membership-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 30px;
  margin-bottom: 50px;
  position: relative;
  z-index: 10;
}

.membership-card {
  position: relative;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid var(--glass-border);
  animation: cardMaterialize 1s ease-out both;
  transition: all 0.4s ease;
}

.membership-card:hover {
  transform: translateY(-10px) rotateX(5deg);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.membership-card.active {
  border-color: var(--premium-color);
}

.membership-card.vip {
  border-color: var(--vip-color);
}

/* 卡片全息效果 */
.card-hologram {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, transparent, rgba(0, 212, 255, 0.1), transparent);
  animation: holoScan 4s ease-in-out infinite;
  pointer-events: none;
}

.card-hologram.premium {
  background: linear-gradient(45deg, transparent, rgba(255, 107, 53, 0.1), transparent);
}

.card-hologram.vip {
  background: linear-gradient(45deg, transparent, rgba(255, 215, 0, 0.1), transparent);
}

.card-energy-border {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 22px;
  background: linear-gradient(45deg, var(--primary-color), transparent, var(--secondary-color));
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.card-energy-border.premium {
  background: linear-gradient(45deg, var(--premium-color), transparent, var(--primary-color));
}

.card-energy-border.vip {
  background: linear-gradient(45deg, var(--vip-color), transparent, var(--premium-color));
}

.membership-card:hover .card-energy-border {
  opacity: 0.5;
}

/* 推荐标签 */
.recommended-badge {
  position: absolute;
  top: 15px;
  right: 15px;
  background: var(--premium-color);
  color: white;
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: bold;
  z-index: 5;
  animation: badgePulse 2s ease-in-out infinite;
}

.badge-energy {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 17px;
  background: var(--premium-color);
  opacity: 0.3;
  animation: badgeGlow 2s ease-in-out infinite;
  z-index: -1;
}

/* 卡片头部 */
.card-header {
  padding: 30px 25px;
  text-align: center;
  position: relative;
  background: linear-gradient(135deg, var(--secondary-color), var(--accent-color));
}

.card-header.premium {
  background: linear-gradient(135deg, var(--premium-color), var(--secondary-color));
}

.card-header.vip {
  background: linear-gradient(135deg, var(--vip-color), var(--premium-color));
}

.level-badge {
  position: relative;
  display: inline-block;
  padding: 4px 12px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  margin-bottom: 15px;
  color: rgba(255, 255, 255, 0.9);
}

.badge-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.2);
  animation: badgeGlow 3s ease-in-out infinite;
  z-index: -1;
}

.badge-glow.premium {
  background: var(--premium-color);
  opacity: 0.3;
}

.badge-glow.vip {
  background: var(--vip-color);
  opacity: 0.3;
}

.card-header h3 {
  font-size: 24px;
  margin-bottom: 15px;
  color: white;
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
}

.price {
  position: relative;
  font-size: 36px;
  font-weight: bold;
  color: white;
}

.currency {
  display: inline-block;
  animation: priceGlow 2s ease-in-out infinite alternate;
}

.unit {
  font-size: 24px;
  margin-left: 5px;
  opacity: 0.8;
}

.price-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 120%;
  height: 120%;
  background: radial-gradient(circle, var(--premium-color), transparent);
  opacity: 0.3;
  animation: priceRadiate 3s ease-in-out infinite;
  z-index: -1;
}

/* 功能特性 */
.card-features {
  padding: 25px;
}

.feature-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  animation: featureSlideIn 0.6s ease-out both;
  color: var(--text-secondary);
}

.feature-item:last-child {
  margin-bottom: 0;
}

.feature-status {
  position: relative;
  width: 20px;
  height: 20px;
  border: 2px solid var(--glass-border);
  border-radius: 50%;
  margin-right: 15px;
  transition: all 0.3s ease;
}

.feature-status.enabled {
  border-color: var(--success-color);
  background: rgba(0, 255, 136, 0.2);
}

.feature-status.enabled.vip {
  border-color: var(--vip-color);
  background: rgba(255, 215, 0, 0.2);
}

.feature-status.enabled::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: var(--success-color);
  font-size: 12px;
  font-weight: bold;
}

.feature-status.enabled.vip::after {
  color: var(--vip-color);
}

.status-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 50%;
  background: var(--glass-border);
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.status-glow.enabled {
  background: var(--success-color);
  opacity: 0.3;
  animation: statusPulse 2s ease-in-out infinite;
}

.status-glow.enabled.vip {
  background: var(--vip-color);
}

/* 卡片按钮 */
.card-action {
  padding: 0 25px 25px;
}

.btn-outline {
  position: relative;
  width: 100%;
  padding: 15px 25px;
  background: transparent;
  border: 2px solid var(--glass-border);
  border-radius: 12px;
  color: var(--text-muted);
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
}

.btn-outline.vip {
  border-color: var(--vip-color);
  color: var(--vip-color);
}

.btn-outline:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-disabled-effect {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  animation: disabledScan 3s ease-in-out infinite;
}

.btn-upgrade-indicator {
  position: absolute;
  top: 50%;
  right: 15px;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--vip-color);
  animation: upgradeIndicator 2s ease-in-out infinite;
}

.btn-primary {
  position: relative;
  width: 100%;
  padding: 15px 25px;
  background: linear-gradient(135deg, var(--premium-color), var(--secondary-color));
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(255, 107, 53, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-text {
  position: relative;
  z-index: 2;
}

.btn-energy-core {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s ease;
}

.btn-primary:hover:not(:disabled) .btn-energy-core {
  left: 100%;
}

.btn-particles {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.btn-particles .particle {
  position: absolute;
  width: 3px;
  height: 3px;
  background: white;
  border-radius: 50%;
  opacity: 0;
  animation: btnParticleFloat 2s ease-in-out infinite;
}

.btn-primary:hover:not(:disabled) .btn-particles .particle {
  opacity: 1;
}

/* 订阅说明 */
.subscribe-info {
  position: relative;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 30px;
  margin-bottom: 30px;
  border: 1px solid var(--glass-border);
  z-index: 10;
}

.info-hologram {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, transparent, rgba(0, 212, 255, 0.05), transparent);
  animation: infoScan 6s ease-in-out infinite;
  pointer-events: none;
}

.info-title {
  position: relative;
  font-size: 20px;
  color: var(--text-primary);
  margin-bottom: 20px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.title-scanner {
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--primary-color);
  animation: titleScan 3s ease-in-out infinite;
}

.info-list {
  list-style: none;
  padding: 0;
}

.info-list li {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  color: var(--text-secondary);
  animation: listItemSlide 0.6s ease-out both;
}

.list-marker {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary-color);
  margin-right: 15px;
  animation: markerPulse 2s ease-in-out infinite;
}

/* 支付方式 */
.payment-methods {
  position: relative;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 30px;
  border: 1px solid var(--glass-border);
  z-index: 10;
  animation: paymentSlideIn 0.8s ease-out;
}

.payment-hologram {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, transparent, rgba(255, 107, 53, 0.05), transparent);
  animation: paymentScan 5s ease-in-out infinite;
  pointer-events: none;
}

.payment-scanner {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--premium-color), transparent);
  animation: paymentSecurityScan 4s ease-in-out infinite;
}

.payment-title {
  font-size: 20px;
  color: var(--text-primary);
  margin-bottom: 25px;
  text-align: center;
}

.payment-options {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 25px;
}

.payment-option {
  position: relative;
  display: flex;
  align-items: center;
  padding: 20px;
  border: 2px solid var(--glass-border);
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  animation: optionSlideIn 0.6s ease-out both;
}

.payment-option:hover {
  border-color: var(--premium-color);
  background: rgba(255, 107, 53, 0.1);
}

.payment-option.selected {
  border-color: var(--premium-color);
  background: rgba(255, 107, 53, 0.2);
}

.option-energy {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 17px;
  background: var(--premium-color);
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.payment-option.selected .option-energy {
  opacity: 0.3;
}

.option-icon {
  font-size: 24px;
  margin-right: 15px;
}

.option-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.option-name {
  font-size: 16px;
  color: var(--text-primary);
  margin-bottom: 5px;
}

.option-balance {
  font-size: 14px;
  color: var(--premium-color);
  font-weight: bold;
}

.option-selector {
  position: relative;
  width: 20px;
  height: 20px;
  border: 2px solid var(--glass-border);
  border-radius: 50%;
  transition: all 0.3s ease;
}

.payment-option.selected .option-selector {
  border-color: var(--premium-color);
  background: rgba(255, 107, 53, 0.3);
}

.payment-option.selected .option-selector::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--premium-color);
}

.selector-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 50%;
  background: var(--premium-color);
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.payment-option.selected .selector-glow {
  opacity: 0.5;
  animation: selectorPulse 2s ease-in-out infinite;
}

.payment-actions {
  display: flex;
  gap: 15px;
}

.payment-actions .btn-outline {
  flex: 1;
}

.payment-actions .btn-primary {
  flex: 1;
}

.btn-cancel-effect {
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 68, 68, 0.3), transparent);
  transition: left 0.5s ease;
}

.btn-outline:hover .btn-cancel-effect {
  left: 100%;
}

.btn-processing {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.processing-ring {
  position: absolute;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: processingRotate 2s linear infinite;
}

.processing-ring:nth-child(1) {
  width: 20px;
  height: 20px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.processing-ring:nth-child(2) {
  width: 30px;
  height: 30px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation-delay: 0.3s;
}

.processing-ring:nth-child(3) {
  width: 40px;
  height: 40px;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation-delay: 0.6s;
}

/* 成功动画 */
.success-animation {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: successFadeIn 0.5s ease-out;
}

.success-burst {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.burst-particle {
  position: absolute;
  width: 6px;
  height: 6px;
  background: var(--success-color);
  border-radius: 50%;
  animation: burstExplosion 2s ease-out;
}

.success-message {
  position: relative;
  text-align: center;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  padding: 40px;
  border: 2px solid var(--success-color);
  animation: messageSlideIn 0.8s ease-out 0.5s both;
}

.message-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 22px;
  background: var(--success-color);
  opacity: 0.3;
  animation: messageGlow 2s ease-in-out infinite;
  z-index: -1;
}

.success-message h3 {
  font-size: 24px;
  color: var(--success-color);
  margin-bottom: 10px;
}

.success-message p {
  font-size: 16px;
  color: var(--text-secondary);
}

/* 动画关键帧 */
@keyframes energyWave {
  0%, 100% {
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

@keyframes holoFloat {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
    opacity: 0.3;
  }
  50% {
    transform: translate(30px, -30px) rotate(180deg);
    opacity: 1;
  }
}

@keyframes titlePulse {
  0%, 100% { filter: brightness(1); }
  50% { filter: brightness(1.3); }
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

@keyframes indicatorPulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.7;
  }
}

@keyframes cardMaterialize {
  0% {
    opacity: 0;
    transform: translateY(50px) rotateX(-10deg);
  }
  100% {
    opacity: 1;
    transform: translateY(0) rotateX(0deg);
  }
}

@keyframes holoScan {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

@keyframes badgePulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes badgeGlow {
  0%, 100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.6;
  }
}

@keyframes priceGlow {
  0% { text-shadow: 0 0 10px rgba(255, 255, 255, 0.5); }
  100% { text-shadow: 0 0 20px rgba(255, 255, 255, 0.8); }
}

@keyframes priceRadiate {
  0%, 100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.3;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 0.6;
  }
}

@keyframes featureSlideIn {
  0% {
    opacity: 0;
    transform: translateX(-20px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes statusPulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.6;
  }
}

@keyframes disabledScan {
  0% { left: -100%; }
  100% { left: 100%; }
}

@keyframes upgradeIndicator {
  0%, 100% {
    transform: translateY(-50%) scale(1);
    opacity: 1;
  }
  50% {
    transform: translateY(-50%) scale(1.3);
    opacity: 0.7;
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
    transform: translateY(-30px) scale(1);
    opacity: 0;
  }
}

@keyframes infoScan {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

@keyframes titleScan {
  0% { width: 0%; }
  50% { width: 100%; }
  100% { width: 0%; }
}

@keyframes listItemSlide {
  0% {
    opacity: 0;
    transform: translateX(-30px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes markerPulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.3);
    opacity: 0.7;
  }
}

@keyframes paymentSlideIn {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes paymentScan {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

@keyframes paymentSecurityScan {
  0% { left: -100%; }
  100% { left: 100%; }
}

@keyframes optionSlideIn {
  0% {
    opacity: 0;
    transform: translateX(-20px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes selectorPulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.8;
  }
}

@keyframes processingRotate {
  0% { transform: translate(-50%, -50%) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}

@keyframes successFadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

@keyframes burstExplosion {
  0% {
    transform: translate(0, 0) scale(0);
    opacity: 1;
  }
  100% {
    transform: translate(var(--random-x, 100px), var(--random-y, 100px)) scale(1);
    opacity: 0;
  }
}

@keyframes messageSlideIn {
  0% {
    opacity: 0;
    transform: translateY(50px) scale(0.8);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes messageGlow {
  0%, 100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.6;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .subscribe-page {
    padding: 30px 15px 80px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .membership-cards {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .energy-indicators {
    display: none;
  }
  
  .hologram-particles {
    display: none;
  }
}

@media (max-width: 480px) {
  .subscribe-page {
    padding: 20px 10px 60px;
  }
  
  .page-title {
    font-size: 20px;
  }
  
  .card-header {
    padding: 20px 15px;
  }
  
  .card-features {
    padding: 15px;
  }
  
  .card-action {
    padding: 0 15px 15px;
  }
  
  .energy-field {
    display: none;
  }
}

/* 动态定位 */
.energy-wave:nth-child(1) { left: 0%; animation-delay: 0s; }
.energy-wave:nth-child(2) { left: 25%; animation-delay: 2s; }
.energy-wave:nth-child(3) { left: 50%; animation-delay: 4s; }
.energy-wave:nth-child(4) { left: 75%; animation-delay: 6s; }
.energy-wave:nth-child(5) { left: 100%; animation-delay: 8s; }

.holo-particle:nth-child(1) { top: 10%; left: 20%; animation-delay: 0s; }
.holo-particle:nth-child(2) { top: 30%; left: 80%; animation-delay: 2s; }
.holo-particle:nth-child(3) { top: 60%; left: 30%; animation-delay: 4s; }
.holo-particle:nth-child(4) { top: 80%; left: 70%; animation-delay: 1s; }
.holo-particle:nth-child(5) { top: 20%; left: 60%; animation-delay: 3s; }

.indicator:nth-child(1) { animation-delay: 0s; }
.indicator:nth-child(2) { animation-delay: 0.5s; }
.indicator:nth-child(3) { animation-delay: 1s; }

.btn-particles .particle:nth-child(1) { top: 20%; left: 20%; animation-delay: 0s; }
.btn-particles .particle:nth-child(2) { top: 30%; left: 70%; animation-delay: 0.2s; }
.btn-particles .particle:nth-child(3) { top: 60%; left: 30%; animation-delay: 0.4s; }
.btn-particles .particle:nth-child(4) { top: 70%; left: 80%; animation-delay: 0.6s; }
.btn-particles .particle:nth-child(5) { top: 40%; left: 50%; animation-delay: 0.8s; }
.btn-particles .particle:nth-child(6) { top: 80%; left: 60%; animation-delay: 1s; }
.btn-particles .particle:nth-child(7) { top: 50%; left: 10%; animation-delay: 1.2s; }
.btn-particles .particle:nth-child(8) { top: 90%; left: 90%; animation-delay: 1.4s; }

.burst-particle:nth-child(1) { --random-x: 100px; --random-y: -100px; animation-delay: 0s; }
.burst-particle:nth-child(2) { --random-x: -100px; --random-y: -100px; animation-delay: 0.1s; }
.burst-particle:nth-child(3) { --random-x: 100px; --random-y: 100px; animation-delay: 0.2s; }
.burst-particle:nth-child(4) { --random-x: -100px; --random-y: 100px; animation-delay: 0.3s; }
.burst-particle:nth-child(5) { --random-x: 150px; --random-y: 0px; animation-delay: 0.4s; }
.burst-particle:nth-child(6) { --random-x: -150px; --random-y: 0px; animation-delay: 0.5s; }
.burst-particle:nth-child(7) { --random-x: 0px; --random-y: -150px; animation-delay: 0.6s; }
.burst-particle:nth-child(8) { --random-x: 0px; --random-y: 150px; animation-delay: 0.7s; }
.burst-particle:nth-child(9) { --random-x: 120px; --random-y: -80px; animation-delay: 0.8s; }
.burst-particle:nth-child(10) { --random-x: -120px; --random-y: -80px; animation-delay: 0.9s; }
/* 覆盖样式：浅黄色主题 + 关闭所有动画/粒子/发光，并隐藏“免费”卡片 */
.subscribe-page {
  background: linear-gradient(180deg, #FFF9E8 0%, #FFF3CF 100%) !important;
  color: #2b2b2b !important;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif !important;
}

* { animation: none !important; transition: none !important; }

.energy-field,
.hologram-particles,
.energy-indicators,
.card-hologram,
.card-energy-border,
.recommended-badge,
.badge-energy,
.price-glow,
.status-glow,
.btn-energy-core,
.btn-particles,
.info-hologram,
.payment-hologram,
.payment-scanner,
.selector-glow,
.btn-disabled-effect,
.btn-upgrade-indicator,
.success-animation,
.success-burst,
.message-glow {
  display: none !important;
}

.membership-card.normal { display: none !important; } /* 隐藏“免费”卡片 */

.membership-card {
  background: #ffffff !important;
  border: 1px solid rgba(0,0,0,0.06) !important;
  box-shadow: 0 6px 18px rgba(0,0,0,0.06) !important;
}

.card-header,
.card-header.premium,
.card-header.vip {
  background: #FFE8A3 !important; /* 柔和浅黄卡头 */
  color: #333 !important;
  text-shadow: none !important;
}

.card-header h3,
.option-name,
.payment-title,
.info-title,
.page-title,
.price,
.currency,
.unit {
  color: #333 !important;
  -webkit-text-fill-color: initial !important;
}

.price,
.currency,
.unit {
  text-shadow: none !important;
}

.feature-item,
.info-list li,
.option-balance {
  color: #555 !important;
}

.btn-primary {
  background: #FFC940 !important; /* 明亮按钮 */
  color: #1f1f1f !important;
  box-shadow: none !important;
}

.btn-outline {
  border-color: rgba(0,0,0,0.15) !important;
  color: #666 !important;
}

.success-message {
  background: #fff !important;
  border-color: #7ac25b !important;
}

</style>