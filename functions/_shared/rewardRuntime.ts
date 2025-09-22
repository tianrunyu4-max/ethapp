/**
 * rewardRuntime.ts
 * 后端运行时配置覆盖：从默认 rewardConfig 读取为基线，再用环境变量进行覆盖。
 * 注意：仅后端使用。前端仍引用默认配置文件。
 */
import { rewardConfig as defaults } from './rewardConfig.ts'

// Deno 环境占位，避免类型报错（运行时由 Deno 提供）
declare const Deno: any

function num(envKey: string, fallback: number): number {
  const v = Deno?.env?.get?.(envKey)
  if (v == null || v === '') return fallback
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}

function bool(envKey: string, fallback: boolean): boolean {
  const v = Deno?.env?.get?.(envKey)
  if (v == null || v === '') return fallback
  const s = String(v).toLowerCase()
  if (['1', 'true', 'yes', 'y'].includes(s)) return true
  if (['0', 'false', 'no', 'n'].includes(s)) return false
  return fallback
}

function str(envKey: string, fallback: string): string {
  const v = Deno?.env?.get?.(envKey)
  return v == null || v === '' ? fallback : String(v)
}

export const rewardConfig = {
  ...defaults,
  seeing: {
    ...defaults.seeing,
    enabled: bool('SEEING_ENABLED', defaults.seeing.enabled),
    amountPerPoint: num('SEEING_AMOUNT', defaults.seeing.amountPerPoint)
  },
  peer: {
    ...defaults.peer,
    enabled: bool('PEER_ENABLED', defaults.peer.enabled),
    levelsUp: num('PEER_LEVELS', defaults.peer.levelsUp),
    amountPerLevel: num('PEER_AMOUNT', defaults.peer.amountPerLevel),
    findNearestWithNetwork: bool('PEER_FIND_NEAREST_WITH_NETWORK', defaults.peer.findNearestWithNetwork)
  },
  bonus: {
    ...defaults.bonus,
    enabled: bool('BONUS_ENABLED', defaults.bonus.enabled),
    perPaymentToPool: num('BONUS_PER_PAYMENT', defaults.bonus.perPaymentToPool),
    settleTime: str('BONUS_SETTLE_TIME', defaults.bonus.settleTime),
    // dividendDays 保持代码配置，若需也覆盖，可传逗号分隔 1..7
  },
  mining: {
    ...defaults.mining,
    enabled: bool('MIN_ENABLED', (defaults as any).mining?.enabled ?? true),
    baseDailyRate: num('MIN_BASE_RATE', (defaults as any).mining?.baseDailyRate ?? 0.01),
    accel: {
      ...(defaults as any).mining?.accel ?? {},
      enabled: bool('MIN_ACCEL_ENABLED', (defaults as any).mining?.accel?.enabled ?? true),
      directBoostPerReferral: num('MIN_PER_REF_BOOST', (defaults as any).mining?.accel?.directBoostPerReferral ?? 0.005),
      maxBoost: num('MIN_MAX_BOOST', (defaults as any).mining?.accel?.maxBoost ?? 0.20),
      giftPerSubscribe: { ...(defaults as any).mining?.accel?.giftPerSubscribe ?? {} }
    },
    power: {
      ...(defaults as any).mining?.power ?? {},
      costPerMachine: num('MIN_COST_PER_MACHINE', (defaults as any).mining?.power?.costPerMachine ?? 100)
    },
    restart: {
      ...(defaults as any).mining?.restart ?? {},
      auto: bool('MIN_RESTART_AUTO', (defaults as any).mining?.restart?.auto ?? true),
      thresholdOfAcceleratedPower: num('MIN_RESTART_THRESH', (defaults as any).mining?.restart?.thresholdOfAcceleratedPower ?? 0.8),
      burnRateOnRestart: num('MIN_BURN_RATE', (defaults as any).mining?.restart?.burnRateOnRestart ?? 0.2)
    },
    maxMachinesPerAccount: num('MIN_MAX_MACHINES', (defaults as any).mining?.maxMachinesPerAccount ?? 20),
    exitMultiple: num('MIN_EXIT_MULTIPLE', (defaults as any).mining?.exitMultiple ?? 2)
  }
} as const

export type RewardRuntimeConfig = typeof rewardConfig