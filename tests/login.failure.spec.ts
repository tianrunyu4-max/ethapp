import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Login from '@/apps/main/login.vue'

// mock router
const push = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ push })
}))
const globalStubs = { 'router-link': true }

// mock store：让 setUserInfo 抛错，触发 catch 分支
const setUserInfo = vi.fn(() => { throw new Error('mock failure') })
const setFinanceInfo = vi.fn()
const setNetworkInfo = vi.fn()
vi.mock('@/shared/stores/user', () => ({
  useUserStore: () => ({
    isAuthenticated: false,
    setUserInfo,
    setFinanceInfo,
    setNetworkInfo,
    memberLevel: 'normal',
    directReferrals: 0
  })
}))

describe('Login.vue failure flow (DEMO)', () => {
  it('does not navigate when user store throws, and loading resets', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Login, { global: { stubs: globalStubs } })

    // 点击登录
    const btn = wrapper.find('button.login-btn')
    await btn.trigger('click')

    // 推进 DEMO 延迟 2000ms
    await vi.advanceTimersByTimeAsync(2000)

    // 不应发生跳转
    expect(push).not.toHaveBeenCalled()

    // loading 恢复
    expect(wrapper.find('.btn-text').text()).toBe('安全登录')

    // 失败时应尝试调用 setUserInfo 并抛错
    expect(setUserInfo).toHaveBeenCalled()
    vi.useRealTimers()
  })
})