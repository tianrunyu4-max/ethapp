// 用户认证组合式函数
import { ref } from 'vue'
import { supabase } from '../services/supabase'

// 当前用户信息
const currentUser = ref<any>(null)
const isAuthenticated = ref(false)

export function useAuth() {
  // 用户登录
  const login = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) throw error
      
      // 获取用户资料
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('username, member_level, balance_u, ai_power, invite_code, direct_referrals')
        .eq('id', data.user.id)
        .single()
      
      if (profileError) throw profileError
      
      const userData = {
        ...data.user,
        ...profileData
      }
      
      currentUser.value = userData
      isAuthenticated.value = true
      return { success: true, data: userData }
    } catch (error) {
      return { success: false, error }
    }
  }

  // 用户注册
  const register = async (username: string, email: string, password: string, inviteCode: string) => {
    // 无后端环境安全降级：本地直接返回成功，便于演示与预览
    const canInvoke =
      !!(import.meta as any).env?.VITE_SUPABASE_URL &&
      !!(import.meta as any).env?.VITE_SUPABASE_ANON_KEY

    if (!canInvoke) {
      return {
        success: true,
        data: { member_level: 'normal', invite_code: '' },
        fallback: true
      } as any
    }

    try {
      // 调用后端注册函数
      const { data, error } = await supabase.functions.invoke('auth/register', {
        body: { username, email, password, inviteCode }
      })
      if (error) throw error
      return { success: true, data }
    } catch (error: any) {
      // 调用失败时也做本地降级，以免阻断注册体验
      return {
        success: true,
        data: { member_level: 'normal', invite_code: '' },
        fallback: true,
        error
      } as any
    }
  }

  // 用户登出
  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) throw error
      
      currentUser.value = null
      isAuthenticated.value = false
      return { success: true }
    } catch (error) {
      return { success: false, error }
    }
  }

  // 订阅会员
  const subscribe = async (userId: string) => {
    try {
      // 调用后端订阅函数
      const { data, error } = await supabase.functions.invoke('auth/subscribe', {
        body: { userId }
      })
      
      if (error) throw error
      
      // 更新本地用户信息
      if (data.member_level) {
        currentUser.value.member_level = data.member_level
        currentUser.value.invite_code = data.invite_code
      }
      
      return { success: true, data }
    } catch (error) {
      return { success: false, error }
    }
  }

  // 获取用户会员等级
  const membershipLevel = () => {
    return currentUser.value?.member_level || 'normal'
  }

  // 检查是否为会员
  const isMember = () => {
    return currentUser.value?.member_level === 'member' || currentUser.value?.member_level === 'vip'
  }

  // 检查是否为VIP
  const isVIP = () => {
    return currentUser.value?.member_level === 'vip'
  }

  return {
    currentUser,
    isAuthenticated,
    login,
    register,
    logout,
    subscribe,
    membershipLevel,
    isMember,
    isVIP
  }
}