import { describe, it, expect, vi } from 'vitest'

// mock 用户状态（在导入路由之前）
const userState = { isAuthenticated: false, memberLevel: 'normal' as 'normal' | 'member' | 'vip' }
vi.mock('@/shared/stores/user', () => ({
  useUserStore: () => userState
}))

// mock supabase，避免环境变量相关副作用
vi.mock('@/shared/services/supabase', () => ({
  supabase: {
    from: () => ({ select: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
    auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) }
  }
}))

// 动态导入路由
const importRouter = async () => {
  const mod = await import('@/router')
  return mod.default
}
const nextTickAsync = () => new Promise((r) => setTimeout(r, 0))

describe('Subscribe route auth guard', () => {
  it('redirects unauthenticated user from /subscribe to /login', async () => {
    userState.isAuthenticated = false
    const router = await importRouter()

    try {
      await router.push('/subscribe')
    } catch {}
    await nextTickAsync()
    await nextTickAsync()

    expect(router.currentRoute.value.path).toBe('/login')
  })
})