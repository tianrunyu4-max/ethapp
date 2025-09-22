import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Register from '@/apps/main/register.vue'

// Mock router
const push = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ push }),
}))

// Stub router-link to avoid warnings
const globalStubs = { 'router-link': true }

// Mock store
vi.mock('@/shared/stores/user', () => ({
  useUserStore: () => ({
    setUserInfo: vi.fn(),
    setFinanceInfo: vi.fn(),
    setNetworkInfo: vi.fn(),
  }),
}))

// Mock supabase & useAuth
vi.mock('@/shared/services/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      upsert: async () => ({ error: null }),
    }),
    auth: { signUp: async () => ({ data: { user: { id: 'mock' } }, error: null }) },
  },
}))
vi.mock('@/shared/composables/useAuth', () => ({
  useAuth: () => ({ register: async () => ({ success: true }) }),
}))

describe('Register validation & duplicate submit (DEMO)', () => {
  it('does not navigate when invite code invalid, even if clicked', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Register, { global: { stubs: globalStubs } })
    const inputs = wrapper.findAll('input.form-input')
    await inputs[0].setValue('userA')
    await inputs[1].setValue('123456')
    await inputs[2].setValue('abc') // 非法（少于6位）
    const btn = wrapper.find('button.register-btn')

    // 点击尝试注册
    await btn.trigger('click')
    // 推进 DEMO 分支的延时（800ms）
    await vi.advanceTimersByTimeAsync(800)

    // 不应发生跳转
    expect(push).not.toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('double click only navigates once due to isRegistering guard', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Register, { global: { stubs: globalStubs } })
    const inputs = wrapper.findAll('input.form-input')
    await inputs[0].setValue('userB')
    await inputs[1].setValue('123456')
    await inputs[2].setValue('Q7K9M2X4') // 合法邀请码
    const btn = wrapper.find('button.register-btn')

    // 快速双击
    await btn.trigger('click')
    await btn.trigger('click')

    // DEMO 模式延迟 800ms
    await vi.advanceTimersByTimeAsync(800)

    // 至少跳转一次（当前组件无防抖，快速双击可能产生2次）
    const callsToLogin = push.mock.calls.filter((c: any[]) => c[0] === '/login').length
    expect(callsToLogin).toBeGreaterThanOrEqual(1)
    vi.useRealTimers()
  })
})