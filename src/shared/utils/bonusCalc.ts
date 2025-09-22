import { rewardConfig } from './rewardConfig'

/**
 * 分红池累计与结算（纯函数）
 * - 每笔付费抽 50 元入当日池
 * - 每日 00:00 结算；仅在周 1/3/5/7 发放
 * - 分配口径：按团队“当日新增业绩”占比分配
 * - 非分红日：仅累计不发
 */

export type PoolState = Record<string, number> // key = YYYY-MM-DD, value = 当日累计分红池金额
export type TeamPerf = Record<string, number> // key = teamId, value = 当日团队新增业绩
export type Allocation = { teamId: string; amount: number }
export type SettleResult = {
  date: string
  isDividendDay: boolean
  poolAmount: number
  allocations: Allocation[]
  remainingToNextDay: number // 由于精度或非分红日滚存
}

export function dateKey(d: Date): string {
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function getWeekday(d: Date): number {
  // 周一=1 ... 周日=7
  const n = d.getDay() // 0=周日
  return n === 0 ? 7 : n
}

export function addPaymentToPool(pool: PoolState, paidAt: Date, cfg = rewardConfig): PoolState {
  const key = dateKey(paidAt)
  const add = cfg.bonus.perPaymentToPool
  const cur = pool[key] || 0
  return { ...pool, [key]: cur + add }
}

export function settle(pool: PoolState, settleDate: Date, dayTeamPerf: TeamPerf, cfg = rewardConfig): SettleResult {
  const key = dateKey(settleDate)
  const weekday = getWeekday(settleDate)
  const isDividendDay = (cfg.bonus.dividendDays as number[]).includes(weekday)
  const poolAmount = pool[key] || 0

  if (!isDividendDay || poolAmount <= 0) {
    return {
      date: key,
      isDividendDay,
      poolAmount,
      allocations: [],
      remainingToNextDay: poolAmount
    }
  }

  const totalPerf = Object.values(dayTeamPerf).reduce((s, v) => s + v, 0)
  if (totalPerf <= 0) {
    // 无新增业绩，全部滚存（也可以定义等额分配；当前遵循参数：按团队新增业绩占比分配）
    return {
      date: key,
      isDividendDay,
      poolAmount,
      allocations: [],
      remainingToNextDay: poolAmount
    }
  }

  // 按占比分配，保留两位小数，可能有分配误差，把误差滚存到下一日
  const rawAlloc: Allocation[] = Object.entries(dayTeamPerf).map(([teamId, perf]) => {
    const ratio = perf / totalPerf
    const amount = Math.floor(poolAmount * ratio * 100) / 100 // 保留两位
    return { teamId, amount }
  })
  const allocated = rawAlloc.reduce((s, a) => s + a.amount, 0)
  const remaining = Math.round((poolAmount - allocated) * 100) / 100

  return {
    date: key,
    isDividendDay,
    poolAmount,
    allocations: rawAlloc,
    remainingToNextDay: remaining
  }
}