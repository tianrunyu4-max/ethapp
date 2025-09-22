import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Login from '@/apps/main/login.vue'

// Mock router
const push = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ push }),
}))

// Mock Pinia store
const setUserInfo = vi.fn()
const setFinanceInfo = vi.fn()
const setNetworkInfo = vi.fn()
vi.mock('@/shared/stores/user', () => ({
  useUserStore: () => ({
    isAuthenticated: false,
    setUserInfo,
    setFinanceInfo,
    setNetworkInfo,
    directReferrals: 0,
  }),
}))

describe('Login.vue (DEMO mode)', () => {
  it('logs in and navigates to /my', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Login)

    const inputs = wrapper.findAll('input.form-input')
    expect(inputs.length).toBeGreaterThanOrEqual(2)
    await inputs[0].setValue('userA')
    await inputs[1].setValue('pwd123')

    const btn = wrapper.find('button.login-btn')
    expect(btn.attributes('disabled')).toBeUndefined()

    await btn.trigger('click')
    // 登录模拟延迟 2000ms
    await vi.advanceTimersByTimeAsync(2000)

    expect(setUserInfo).toHaveBeenCalled()
    expect(setFinanceInfo).toHaveBeenCalled()
    expect(setNetworkInfo).toHaveBeenCalled()
    expect(push).toHaveBeenCalledWith('/my')

    vi.useRealTimers()
  })
})