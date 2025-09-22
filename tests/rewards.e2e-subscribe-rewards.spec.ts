import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Subscribe from '@/apps/main/subscribe.vue'
import { resetRewards, getAllRewards } from '@/shared/utils/rewardRecorder'

// hoisted mock: mock user store to控制余额、会员状态、上级链等
const m = vi.hoisted(() => {
  const state = {
    id: 'U1000',
    balance: 500,            // 充足余额（为单价200元预留）
    memberLevel: 'guest',
    directReferrals: 0,
    inviteCode: null,
    uplineIds: ['A1','A2','A3','A4','A5'], // 5级上级链
  }
  return {
    state,
    setNetworkInfo: vi.fn((payload: any) => {
      Object.assign(state, payload)
    }),
  }
})

vi.mock('@/shared/stores/user', () => {
  return {
    useUserStore: () => ({
      ...m.state,
      setNetworkInfo: m.setNetworkInfo,
    }),
  }
})

describe('订阅成功 → 分润记账（DEMO）', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-01T00:00:00Z'))
    m.state.balance = 500
    m.state.memberLevel = 'guest'
    m.setNetworkInfo.mockClear()
    resetRewards()
  })

  it('支付成功后写入 5 级分润记录（每级 1.5U，总 7.5U）', async () => {
    const wrapper = mount(Subscribe)

    // 打开支付面板
    await wrapper.get('.membership-card.member .btn-primary').trigger('click')
    // 选择钱包支付
    await wrapper.findAll('.payment-option').at(0)!.trigger('click')
    // 点击确认支付
    await wrapper.get('.payment-actions .btn-primary').trigger('click')

    // 推进“接口等待 3s”定时器
    await vi.runOnlyPendingTimersAsync()

    // 验证 setNetworkInfo 被调用（升为 member）
    expect(m.setNetworkInfo).toHaveBeenCalled()
    // 验证分润记录
    const records = getAllRewards()
    expect(records.length).toBe(1)
    const rec = records[0]
    expect(rec.userId).toBe('U1000')
    expect(rec.total).toBe(7.5) // 5*1.5U
    expect(rec.payouts.length).toBe(5)
    // 校验每级与金额
    rec.payouts.forEach((p, idx) => {
      expect(p.level).toBe(idx + 1)
      expect(p.amount).toBe(1.5)
    })
    // 收款人顺序保持
    expect(rec.payouts.map(p => p.userId)).toEqual(['A1','A2','A3','A4','A5'])
  })

  it('余额不足时不应写入分润记录', async () => {
    m.state.balance = 0
    const wrapper = mount(Subscribe)

    await wrapper.get('.membership-card.member .btn-primary').trigger('click')
    await wrapper.findAll('.payment-option').at(0)!.trigger('click')
    await wrapper.get('.payment-actions .btn-primary').trigger('click')

    // 没有成功支付所以也不会有 3s 定时器回调触发分润
    // 跑一下 pending 以防有其他微任务
    await vi.runOnlyPendingTimersAsync().catch(() => {})

    const records = getAllRewards()
    expect(records.length).toBe(0)
  })
})