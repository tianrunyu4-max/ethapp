// VIP 升级判定工具：直推满 3 个付费会员 => 从 member 升级为 vip
export function shouldUpgradeToVip(currentLevel: 'normal' | 'member' | 'vip', directReferralsPaid: number): boolean {
  if (currentLevel === 'vip') return false
  return directReferralsPaid >= 3
}

// 可扩展：根据直推数返回目标等级（便于以后按梯度扩展）
export function nextLevelByReferrals(currentLevel: 'normal' | 'member' | 'vip', directReferralsPaid: number): 'normal' | 'member' | 'vip' {
  if (currentLevel === 'vip') return 'vip'
  return shouldUpgradeToVip(currentLevel, directReferralsPaid) ? 'vip' : currentLevel
}