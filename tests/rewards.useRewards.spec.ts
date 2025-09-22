import { describe, it, expect, vi, beforeEach } from 'vitest'

// 使用 vi.hoisted 创建可被 mock 工厂安全引用的句柄
const m = vi.hoisted(() => {
  return {
    invoke: vi.fn(),
    fromChain: {
      select: vi.fn(),
      eq: vi.fn(),
      order: vi.fn(),
      limit: vi.fn(),
      single: vi.fn()
    }
  }
})

// 在工厂内部只引用 m，不引用本文件未初始化的顶层变量
vi.mock('@/shared/services/supabase', () => ({
  supabase: {
    functions: { invoke: m.invoke },
    from: () => ({
      select: m.fromChain.select.mockReturnThis(),
      eq: m.fromChain.eq.mockReturnThis(),
      order: m.fromChain.order.mockReturnThis(),
      limit: m.fromChain.limit,
      single: m.fromChain.single
    })
  }
}))

import { useRewards } from '@/shared/composables/useRewards'

describe('useRewards composable', () => {
  beforeEach(() => {
    m.invoke.mockReset()
    m.fromChain.select.mockReset()
    m.fromChain.eq.mockReset()
    m.fromChain.order.mockReset()
    m.fromChain.limit.mockReset()
    m.fromChain.single.mockReset()
  })

  it('calculateSeeingReward: success path', async () => {
    m.invoke.mockResolvedValueOnce({ data: { ok: true }, error: null })
    const { calculateSeeingReward } = useRewards()
    const res = await calculateSeeingReward()
    expect(m.invoke).toHaveBeenCalledWith('rewards/calc')
    expect(res.success).toBe(true)
    expect(res.data).toEqual({ ok: true })
  })

  it('calculateSeeingReward: error path', async () => {
    m.invoke.mockResolvedValueOnce({ data: null, error: new Error('boom') })
    const { calculateSeeingReward } = useRewards()
    const res = await calculateSeeingReward()
    expect(res.success).toBe(false)
    expect(res.error).toBeInstanceOf(Error)
  })

  it('getRewardsHistory: populate recentRewards and return data', async () => {
    const rows = [
      { id: 1, type: 'reward', amount: 2, created_at: '2024-01-01T00:00:00Z' },
      { id: 2, type: 'reward', amount: 2, created_at: '2024-01-02T00:00:00Z' }
    ]
    // 模拟 .from('earnings').select('*').eq('type','reward').order().limit()
    m.fromChain.select.mockReturnThis?.()
    m.fromChain.eq.mockReturnThis?.()
    m.fromChain.order.mockReturnThis?.()
    m.fromChain.limit.mockResolvedValueOnce({ data: rows, error: null })

    const { getRewardsHistory, rewardsData } = useRewards()
    const res = await getRewardsHistory()
    expect(res.success).toBe(true)
    expect(rewardsData.value.recentRewards).toEqual(rows)
  })

  it('getRewardsHistory: error path', async () => {
    m.fromChain.limit.mockResolvedValueOnce({ data: null, error: new Error('db err') })
    const { getRewardsHistory } = useRewards()
    const res = await getRewardsHistory()
    expect(res.success).toBe(false)
    expect(res.error).toBeInstanceOf(Error)
  })

  it('getTotalRewards: sets totalRewards from profiles.balance_u', async () => {
    // 重置 from 链，模拟 profiles.balance_u 查询
    m.fromChain.single = vi.fn().mockResolvedValueOnce({ data: { balance_u: 123 }, error: null })
    const { getTotalRewards, rewardsData } = useRewards()
    const res = await getTotalRewards()
    expect(res.success).toBe(true)
    expect(rewardsData.value.totalRewards).toBe(123)
  })

  it('getTotalRewards: error path', async () => {
    m.fromChain.single = vi.fn().mockResolvedValueOnce({ data: null, error: new Error('bad') })
    const { getTotalRewards } = useRewards()
    const res = await getTotalRewards()
    expect(res.success).toBe(false)
    expect(res.error).toBeInstanceOf(Error)
  })
})