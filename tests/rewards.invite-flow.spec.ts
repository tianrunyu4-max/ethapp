import { describe, it, expect } from 'vitest'
import { computeLevelRewards, sumRewards } from '@/shared/utils/rewardCalc'

describe('Rewards - invite chain payout flow (max 5 levels, 2U each)', () => {
  it('A→B→C→D→E 链，触发者下面新增订阅，向上 5 级各 2U，总 10U', () => {
    // 从触发用户向上的邀请链（第一个是直推人）
    const uplines = ['A','B','C','D','E','F'] // F 超过 5 级，应被忽略
    const payouts = computeLevelRewards(uplines) // 默认 5 级 * 2U
    expect(payouts.map(p => p.userId)).toEqual(['A','B','C','D','E'])
    expect(payouts.map(p => p.level)).toEqual([1,2,3,4,5])
    expect(payouts.map(p => p.amount)).toEqual([2,2,2,2,2])
    expect(sumRewards(payouts)).toBe(10)
  })

  it('链路不足 5 级时按实际级数返利', () => {
    const payouts = computeLevelRewards(['A','B'])
    expect(payouts.length).toBe(2)
    expect(sumRewards(payouts)).toBe(4)
  })

  it('空/重复/自环去重：仅首个有效 ID 生效，顺序保持不变', () => {
    const payouts = computeLevelRewards(['A', '', null as any, 'A', 'B', 'B', 'C', 'A'])
    expect(payouts.map(p => p.userId)).toEqual(['A','B','C'])
    expect(payouts.map(p => p.level)).toEqual([1,2,3])
    expect(sumRewards(payouts)).toBe(6)
  })

  it('无上级 => 无分润', () => {
    const payouts = computeLevelRewards([])
    expect(payouts).toEqual([])
    expect(sumRewards(payouts)).toBe(0)
  })
})