import { describe, it, expect } from 'vitest'
import { computeLevelRewards, sumRewards } from '@/shared/utils/rewardCalc'

describe('rewardCalc - computeLevelRewards', () => {
  it('returns 5 levels x 2U when 5+ unique uplines provided', () => {
    const uplines = ['A','B','C','D','E','F','G']
    const payouts = computeLevelRewards(uplines) // default 5 levels, 2U each
    expect(payouts.map(p => p.userId)).toEqual(['A','B','C','D','E'])
    expect(payouts.map(p => p.level)).toEqual([1,2,3,4,5])
    expect(payouts.map(p => p.amount)).toEqual([2,2,2,2,2])
    expect(sumRewards(payouts)).toBe(10)
  })

  it('handles shorter chains (only 2 uplines)', () => {
    const payouts = computeLevelRewards(['A','B'])
    expect(payouts.length).toBe(2)
    expect(sumRewards(payouts)).toBe(4)
  })

  it('skips empty/invalid/duplicate ids and preserves order of first unique IDs', () => {
    const payouts = computeLevelRewards(['A', '', null as any, 'A', 'B', 'B', 'C'])
    expect(payouts.map(p => p.userId)).toEqual(['A','B','C'])
    expect(payouts.map(p => p.level)).toEqual([1,2,3])
    expect(sumRewards(payouts)).toBe(6)
  })

  it('supports custom levels and per-level amount', () => {
    const payouts = computeLevelRewards(['A','B','C','D'], 3, 5)
    expect(payouts.map(p => p.userId)).toEqual(['A','B','C'])
    expect(payouts.map(p => p.amount)).toEqual([5,5,5])
    expect(sumRewards(payouts)).toBe(15)
  })

  it('self-loop / ring: later duplicates are ignored', () => {
    const payouts = computeLevelRewards(['A','B','C','B','A','D'])
    expect(payouts.map(p => p.userId)).toEqual(['A','B','C','D'])
    expect(payouts.map(p => p.level)).toEqual([1,2,3,4])
  })

  it('all invalid -> empty result', () => {
    const payouts = computeLevelRewards(['', null as any, undefined as any])
    expect(payouts).toEqual([])
    expect(sumRewards(payouts)).toBe(0)
  })
})