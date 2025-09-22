import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router'
import { useUserStore } from '@/shared/stores/user'
import MyPage from '../apps/main/my.vue'
import TransferPage from '../apps/main/transfer.vue'
import MiningPage from '../apps/main/mining.vue'
import RulesPage from '../apps/main/rules.vue'
import GroupChatList from '../apps/chat/group-chat.vue'
import GroupChatRoom from '../apps/chat/group-chat-id.vue'
import LoginPage from '../apps/main/login.vue'
import RegisterPage from '../apps/main/register.vue'
import SubscribePage from '../apps/main/subscribe.vue'

import AdminPage from '../apps/main/admin.vue'

const router = createRouter({
  history: import.meta.env.TEST ? createMemoryHistory() : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'Login',
      component: LoginPage,
      meta: { showNav: false }
    },
    {
      path: '/register',
      name: 'Register',
      component: RegisterPage,
      meta: { showNav: false }
    },
    {
      path: '/subscribe',
      name: 'Subscribe',
      component: SubscribePage,
      meta: { showNav: true }
    },
    {
      path: '/my',
      name: 'My',
      component: MyPage,
      meta: { showNav: true }
    },
    {
      path: '/transfer',
      name: 'Transfer',
      component: TransferPage,
      meta: { showNav: true }
    },
    {
      path: '/mining',
      name: 'Mining',
      component: MiningPage,
      meta: { showNav: true }
    },
    {
      path: '/rules',
      name: 'Rules',
      component: RulesPage,
      meta: { showNav: true }
    },
    {
      path: '/rewards-log',
      name: 'RewardsLog',
      component: () => import('@/apps/main/rewards-log.vue'),
      meta: { showNav: true }
    },
    {
      path: '/group-chat',
      name: 'GroupChatList',
      component: GroupChatList,
      meta: { showNav: true }
    },
    {
      path: '/admin',
      name: 'Admin',
      component: AdminPage,
      meta: { showNav: false }
    },
    {
      path: '/group-chat/:id',
      name: 'GroupChatRoom',
      component: GroupChatRoom,
      meta: { showNav: false }
    }
  ]
})

 // 路由守卫（认证 + 会员等级控制）
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  // 公开页面白名单
  const publicPaths = ['/', '/login', '/register', '/admin']
  const requiresAuth = !publicPaths.includes(to.path)

  // 认证拦截
  if (requiresAuth && !userStore.isAuthenticated) {
    return next('/')
  }

  // 已登录访问开场页 => 重定向我的
  if (!requiresAuth && userStore.isAuthenticated && to.path === '/') {
    return next('/my')
  }

  // 会员权限控制（可在路由 meta 上使用 requiresMember / requiresVip）
  const meta: any = to.meta || {}
  const level = userStore.memberLevel || 'normal'
  const isMember = level === 'member' || level === 'vip'
  const isVip = level === 'vip'

  if (meta.requiresVip && !isVip) {
    // 非VIP访问VIP页面 -> 引导到订阅页
    return next({ path: '/subscribe', query: { from: to.fullPath, need: 'vip' } })
  }
  if (meta.requiresMember && !isMember) {
    // 非会员访问会员页面 -> 引导到订阅页
    return next({ path: '/subscribe', query: { from: to.fullPath, need: 'member' } })
  }

  next()
})

if ((import.meta as any).env?.TEST || (import.meta as any).env?.VITE_DEMO_MODE) {
  // 仅测试/DEMO环境暴露后端入口
  router.addRoute({
    path: '/dev/functions',
    name: 'DevFunctions',
    component: () => import('@/apps/main/BackendEntry.vue'),
    meta: { showNav: false }
  })
}

export default router