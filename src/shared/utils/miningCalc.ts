/**
 * AI 矿机计算工具（纯函数）
 * 规则摘录：
 * - 成本：100 算力/台；最多 20 台
 * - 基础日释放率 1% + 直推每人 +0.5%（封顶 +20%） → 总日化上限 21%
 * - 自动重启：每日新增算力 < 总加速算力的 80% 则重启；重启销毁初始算力的 20%，并将累计释放清零
 * - 出局：累计释放达到（初始算力 × 2）自动停止
 */

export type MiningParams = {
  baseDailyRate: number // 如 0.01
  directReferrals: number
  perReferralBoost: number // 如 0.005
  maxBoost: number // 如 0.20
  maxMachines: number // 如 20
  powerPerMachine: number // 如 100
  restartThreshold: number // 如 0.8
  burnRateOnRestart: number // 如 0.2
  exitMultiple: number // 如 2
}

export type MiningState = {
  initialPower: number // 本周期初始算力（已考虑重启/销毁后）
  releasedPower: number // 本周期累计已释放算力
  activeMachines: number // 当前有效台数（不超过上限）
}

/** 计算当日总日化速率（含加速与封顶），返回 0~(base+maxBoost) */
export function calcDailyRate(baseDailyRate: number, directReferrals: number, perReferralBoost: number, maxBoost: number): number {
  const boost = Math.min(directReferrals * perReferralBoost, maxBoost)
  return baseDailyRate + boost
}

/** 依据“有效算力”与速率，计算当日释放量 */
export function calcDailyRelease(effectivePower: number, dailyRate: number): number {
  if (effectivePower <= 0 || dailyRate <= 0) return 0
  return effectivePower * dailyRate
}

/** 是否达到出局（released >= initial * exitMultiple） */
export function checkExit(releasedPower: number, initialPower: number, exitMultiple: number): boolean {
  if (initialPower <= 0 || exitMultiple <= 0) return false
  return releasedPower >= initialPower * exitMultiple
}

/** 是否触发自动重启：每日新增算力 < 总加速算力 * 阈值 */
export function shouldAutoRestart(dailyNewPower: number, totalAcceleratedPower: number, threshold: number): boolean {
  if (threshold <= 0) return false
  return dailyNewPower < totalAcceleratedPower * threshold
}

/** 执行重启：销毁初始算力的 burnRate，清零累计释放，返回新的初始算力与累计释放 */
export function applyRestart(initialPower: number, burnRate: number): { newInitialPower: number; newReleasedPower: number } {
  const burn = Math.max(0, Math.min(1, burnRate))
  const newInitial = Math.max(0, Math.floor(initialPower * (1 - burn)))
  return { newInitialPower: newInitial, newReleasedPower: 0 }
}

/** 根据投入算力与上限计算“有效台数”和“有效算力上限” */
export function enforceMachineCap(totalPowerInput: number, powerPerMachine: number, maxMachines: number): { allowedMachines: number; cappedPower: number } {
  if (powerPerMachine <= 0 || maxMachines <= 0) return { allowedMachines: 0, cappedPower: 0 }
  const machinesByPower = Math.floor(totalPowerInput / powerPerMachine)
  const allowedMachines = Math.min(machinesByPower, maxMachines)
  const cappedPower = allowedMachines * powerPerMachine
  return { allowedMachines, cappedPower }
}

/** 便捷计算：给定当天新增算力、累计释放、初始算力与直推数，推导“当日释放、是否重启、是否出局”的下一状态 */
export function nextMiningDay(params: MiningParams, state: MiningState, todayNewPower: number) {
  // 台数上限处理（若 todayNewPower 带来新增机器，外部应已转换为 totalPower 再入参。本函数不直接累加初始算力，以状态为准）
  const dailyRate = calcDailyRate(params.baseDailyRate, params.directReferrals, params.perReferralBoost, params.maxBoost)

  // 假定“总加速算力”为 initialPower（或外部可传入更精确口径）
  const totalAcceleratedPower = state.initialPower

  const needRestart = shouldAutoRestart(todayNewPower, totalAcceleratedPower, params.restartThreshold)
  let initial = state.initialPower
  let released = state.releasedPower

  if (needRestart) {
    const r = applyRestart(initial, params.burnRateOnRestart)
    initial = r.newInitialPower
    released = r.newReleasedPower
  }

  const todayRelease = calcDailyRelease(initial, dailyRate)
  released += todayRelease

  const exited = checkExit(released, initial, params.exitMultiple)

  return {
    needRestart,
    dailyRate,
    todayRelease,
    exited,
    nextState: {
      initialPower: initial,
      releasedPower: released,
      activeMachines: state.activeMachines
    }
  }
}