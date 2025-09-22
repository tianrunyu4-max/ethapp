import { describe, it, expect, vi } from 'vitest'

// mock 用户状态（在导入路由之前）
const userState = { isAuthenticated: false, memberLevel: 'normal' as 'normal' | 'member' | 'vip' }
vi.mock('@/shared/stores/user', () => ({
  useUserStore: () => userState
}))

// 动态导入路由，确保使用到上面的 mock
const importRouter = async () => {
  const mod = await import('@/router')
  return mod.default
}

const nextTickAsync = () => new Promise((r) => setTimeout(r, 0))

vi.mock('@/shared/services/supabase', () => ({
  supabase: {
    from: () => ({ select: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
    auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) }
  }
}))

describe('Router Guard', () => {
  it('redirects unauthenticated user from /my to /login', async () => {
    userState.isAuthenticated = false
    const router = await importRouter()

    try {
      await router.push('/my')
    } catch {}
    await nextTickAsync()
    await nextTickAsync()

    // 守卫先重定向到 '/'，再由路由配置 redirect 到 '/login'
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('navigating from "/" ends up at /login due to static redirect, even when authenticated', async () => {
    userState.isAuthenticated = true
    const router = await importRouter()

    try {
      await router.push('/')
    } catch {}
    await nextTickAsync()
    await nextTickAsync()

    // 由于路由表的 redirect: '/' -> '/login' 比守卫先执行，最终落在 /login
    expect(router.currentRoute.value.path).toBe('/login')
  })
})