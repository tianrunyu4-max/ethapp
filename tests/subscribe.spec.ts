import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Subscribe from '@/apps/main/subscribe.vue'

// mock Pinia store used by Subscribe.vue
const setNetworkInfo = vi.fn()
vi.mock('@/shared/stores/user', () => {
  return {
    useUserStore: () => ({
      balance: 500,
      directReferrals: 0,
      setNetworkInfo,
    }),
  }
})

describe('Subscribe.vue simulated payment', () => {
  it('updates store to member on confirm payment (simulated)', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Subscribe)

    // 打开支付方式面板
    await wrapper.find('.membership-card.member .btn-primary').trigger('click')
    expect(wrapper.find('.payment-methods').exists()).toBe(true)

    // 选择支付方式（第一个：钱包）
    const options = wrapper.findAll('.payment-option')
    expect(options.length).toBeGreaterThan(0)
    await options[0].trigger('click')

    // 确认支付
    const confirmBtn = wrapper.find('.payment-actions .btn-primary')
    await confirmBtn.trigger('click')

    // 推进首个 3 秒（模拟处理完成）
    await vi.advanceTimersByTimeAsync(3000)
    // 等待 DOM 更新
    await Promise.resolve()
    await Promise.resolve()

    // 面板关闭，成功信息出现
    expect(wrapper.find('.payment-methods').exists()).toBe(false)
    expect(wrapper.find('.success-message').exists()).toBe(true)

    // store 被更新为 member，且有模拟邀请码
    expect(setNetworkInfo).toHaveBeenCalled()
    const args = (setNetworkInfo as any).mock.calls.at(-1)[0]
    expect(args.memberLevel).toBe('member')
    expect(args.inviteCode).toBe('ETC888888')

    // 再推进 3 秒（成功动画自动隐藏）
    await vi.advanceTimersByTimeAsync(3000)
    await Promise.resolve()
    expect(wrapper.find('.success-message').exists()).toBe(false)

    vi.useRealTimers()
  })
})