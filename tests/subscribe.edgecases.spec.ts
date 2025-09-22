import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Subscribe from '@/apps/main/subscribe.vue'
import { useUserStore } from '@/shared/stores/user'

// 简单的 userStore mock，确保无需真实登录/后端
vi.mock('@/shared/stores/user', () => {
  const state = {
    memberLevel: 'normal',
    balance: 10,
    directReferrals: 0,
  }
  const store = {
    get memberLevel() { return state.memberLevel },
    set memberLevel(v: string) { state.memberLevel = v },
    get balance() { return state.balance },
    set balance(v: number) { state.balance = v },
    get directReferrals() { return state.directReferrals },
    set directReferrals(v: number) { state.directReferrals = v },
    setNetworkInfo: vi.fn((info: any) => {
      if (info.memberLevel !== undefined) state.memberLevel = info.memberLevel
      if (info.directReferrals !== undefined) state.directReferrals = info.directReferrals
    }),
  }
  return {
    useUserStore: () => store,
  }
})

const flush = () => Promise.resolve()

describe('Subscribe.vue 边界用例', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useRealTimers()
    // 还原 store 初始状态
    const s = useUserStore()
    // 直接重置
    // @ts-ignore
    s.memberLevel = 'normal'
    // @ts-ignore
    s.balance = 10
    // @ts-ignore
    s.directReferrals = 0
  })

  it('已是会员：按钮禁用且点击无效（不弹出支付面板）', async () => {
    const store = useUserStore()
    // 设为已是会员
    // @ts-ignore
    store.memberLevel = 'member'

    const wrapper = mount(Subscribe)

    const btn = wrapper.find('.membership-card.member .btn-primary')
    expect(btn.exists()).toBe(true)
    expect((btn.element as HTMLButtonElement).disabled).toBe(true)

    await btn.trigger('click')
    await flush()

    // 不应弹出支付面板
    expect(wrapper.find('.payment-methods').exists()).toBe(false)
  })

  it('余额不足（钱包<200）：确认支付仅提示错误，不出现成功动画、不升级', async () => {
    const store = useUserStore()
    // 确保不是会员，余额不足
    // @ts-ignore
    store.memberLevel = 'normal'
    // @ts-ignore
    store.balance = 10

    const wrapper = mount(Subscribe)

    // 打开支付面板
    const btn = wrapper.find('.membership-card.member .btn-primary')
    expect((btn.element as HTMLButtonElement).disabled).toBe(false)
    await btn.trigger('click')
    await flush()

    // 选择钱包
    const options = wrapper.findAll('.payment-option')
    expect(options.length).toBeGreaterThan(0)
    // 找到 method === 'wallet' 的项：按显示顺序第一个即钱包
    await options[0].trigger('click')
    await flush()

    // 点击确认支付
    const confirmBtn = wrapper.find('.payment-actions .btn-primary')
    expect(confirmBtn.exists()).toBe(true)
    await confirmBtn.trigger('click')
    await flush()

    // 应显示错误信息，不进入成功动画
    const err = wrapper.find('.payment-error')
    expect(err.exists()).toBe(true)
    expect(err.text()).toContain('余额不足')

    // 不应显示成功动画
    expect(wrapper.find('.success-animation').exists()).toBe(false)

    // 不应调用升级逻辑（setNetworkInfo）
    const spy = (store as any).setNetworkInfo as ReturnType<typeof vi.fn>
    expect(spy).not.toHaveBeenCalled()
  })

  it('支付方式切换：仅一个选中态 .selected', async () => {
    const store = useUserStore()
    // @ts-ignore
    store.memberLevel = 'normal'
    // @ts-ignore
    store.balance = 100 // 余额足够，这里只测试选中态，不触发支付

    const wrapper = mount(Subscribe)
    const btn = wrapper.find('.membership-card.member .btn-primary')
    await btn.trigger('click')
    await flush()

    const options = wrapper.findAll('.payment-option')
    expect(options.length).toBeGreaterThanOrEqual(2)

    // 先点钱包
    await options[0].trigger('click')
    await flush()
    expect(wrapper.findAll('.payment-option.selected').length).toBe(1)
    expect(options[0].classes()).toContain('selected')

    // 再点转账
    await options[1].trigger('click')
    await flush()
    const selected = wrapper.findAll('.payment-option.selected')
    expect(selected.length).toBe(1)
    // 现在应是第二项被选中
    expect(options[1].classes()).toContain('selected')
    if (options[0].classes().includes('selected')) {
      throw new Error('仅允许一个选中态，但检测到两个被选中')
    }
  })
})