// 格式化工具函数
import { ref } from 'vue'

// 货币符号
const currencySymbol = ref('U')

// 格式化货币
export const formatCurrency = (amount: number, symbol: string = currencySymbol.value) => {
  return `${amount.toFixed(2)} ${symbol}`
}

// 格式化时间
export const formatTime = (date: string | Date) => {
  const d = new Date(date)
  return d.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

// 格式化日期时间
export const formatDateTime = (date: string | Date) => {
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 格式化倒计时
export const formatCountdown = (expireTime: number) => {
  const now = Date.now()
  const diff = expireTime - now
  
  if (diff <= 0) return '已过期'
  
  const minutes = Math.floor(diff / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)
  
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

// 格式化会员等级
export const formatMemberLevel = (level: string) => {
  const levels: Record<string, string> = {
    normal: '普通用户',
    member: '订阅代理',
    vip: 'VIP代理'
  }
  
  return levels[level] || level
}

// 格式化数字（添加千位分隔符）
export const formatNumber = (num: number) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}