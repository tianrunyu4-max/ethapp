import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Login from '@/apps/main/login.vue'

// Mock router
const push = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ push }),
}))

// Stub router-link
const globalStubs = { 'router-link': true }

// Mock store
vi.mock('@/shared/stores/user', () => ({
  useUserStore: () => ({
    isAuthenticated: false,
    setUserInfo: vi.fn(),
    setFinanceInfo: vi.fn(),
    setNetworkInfo: vi.fn(),
    directReferrals: 0,
  }),
}))

describe('Login.vue in DEMO mode', () => {
  it('allows login even when fields empty (DEMO behavior) and navigates to /my', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Login, { global: { stubs: globalStubs } })
    const btn = wrapper.find('button.login-btn')
    // DEMO 模式下按钮不禁用
    expect(btn.attributes('disabled')).toBeUndefined()
    await btn.trigger('click')
    await vi.advanceTimersByTimeAsync(2000)
    expect(push).toHaveBeenCalledWith('/my')
    vi.useRealTimers()
  })
})