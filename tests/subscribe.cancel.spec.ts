import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Subscribe from '@/apps/main/subscribe.vue'

// Mock store
const setNetworkInfo = vi.fn()
vi.mock('@/shared/stores/user', () => ({
  useUserStore: () => ({
    balance: 100,
    directReferrals: 0,
    setNetworkInfo,
  }),
}))

describe('Subscribe.vue cancel flow', () => {
  it('does not upgrade when cancel is clicked', async () => {
    const wrapper = mount(Subscribe)
    // 打开支付
    await wrapper.find('.membership-card.member .btn-primary').trigger('click')
    expect(wrapper.find('.payment-methods').exists()).toBe(true)
    // 取消
    await wrapper.find('.payment-actions .btn-outline').trigger('click')
    expect(wrapper.find('.payment-methods').exists()).toBe(false)
    expect(wrapper.find('.success-animation').exists()).toBe(false)
    expect(setNetworkInfo).not.toHaveBeenCalled()
  })
})