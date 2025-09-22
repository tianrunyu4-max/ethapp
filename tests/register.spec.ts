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

// Mock Pinia store (无需断言具体调用)
vi.mock('@/shared/stores/user', () => ({
  useUserStore: () => ({
    setUserInfo: vi.fn(),
    setFinanceInfo: vi.fn(),
    setNetworkInfo: vi.fn(),
  }),
}))

// Mock supabase 服务，避免环境变量缺失报错
vi.mock('@/shared/services/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      upsert: async () => ({ error: null })
    }),
    auth: {
      signUp: async () => ({ data: { user: { id: 'mock-user' } }, error: null })
    }
  }
}))

// Mock useAuth.register，直接返回成功
vi.mock('@/shared/composables/useAuth', () => ({
  useAuth: () => ({
    register: async () => ({ success: true })
  })
}))

describe('Register.vue', () => {
  it('allows register when username+6-digit password+inviteCode valid and navigates to /login', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Register, { global: { stubs: globalStubs } })

    const inputs = wrapper.findAll('input.form-input')
    expect(inputs.length).toBeGreaterThanOrEqual(3)

    // 按表单顺序：用户名、密码、邀请码
    await inputs[0].setValue('userA')
    await inputs[1].setValue('123456')
    await inputs[2].setValue('Q7K9M2X4')

    const btn = wrapper.find('button.register-btn')
    expect(btn.attributes('disabled')).toBeUndefined()

    await btn.trigger('click')
    // DEMO 分支有 800ms 延迟
    await vi.advanceTimersByTimeAsync(800)

    expect(push).toHaveBeenCalledWith('/login')
    vi.useRealTimers()
  })
})