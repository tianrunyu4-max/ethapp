import { describe, it, expect } from 'vitest'
import { shouldUpgradeToVip, nextLevelByReferrals } from '@/shared/utils/rewardVip'

describe('Rewards - VIP auto upgrade (direct referrals >= 3)', () => {
  it('member + 0/1/2 直推 不升级', () => {
    expect(shouldUpgradeToVip('member', 0)).toBe(false)
    expect(shouldUpgradeToVip('member', 1)).toBe(false)
    expect(shouldUpgradeToVip('member', 2)).toBe(false)
    expect(nextLevelByReferrals('member', 2)).toBe('member')
  })

  it('member + 3 直推 升级为 vip', () => {
    expect(shouldUpgradeToVip('member', 3)).toBe(true)
    expect(nextLevelByReferrals('member', 3)).toBe('vip')
  })

  it('normal 用户也可通过 3 直推直接判定为 vip（规则可按需调整）', () => {
    expect(shouldUpgradeToVip('normal', 3)).toBe(true)
    expect(nextLevelByReferrals('normal', 3)).toBe('vip')
  })

  it('已是 vip 不再升级', () => {
    expect(shouldUpgradeToVip('vip', 10)).toBe(false)
    expect(nextLevelByReferrals('vip', 10)).toBe('vip')
  })
})