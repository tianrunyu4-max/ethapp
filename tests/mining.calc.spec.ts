import { describe, it, expect } from 'vitest'
import {
  calcDailyRate,
  calcDailyRelease,
  shouldAutoRestart,
  applyRestart,
  checkExit,
  enforceMachineCap,
  nextMiningDay
} from '@/shared/utils/miningCalc'

describe('miningCalc', () => {
  it('直推加速 0.5%/人，封顶 20%', () => {
    expect(calcDailyRate(0.01, 0, 0.005, 0.20)).toBeCloseTo(0.01, 6)
    expect(calcDailyRate(0.01, 10, 0.005, 0.20)).toBeCloseTo(0.01 + 0.05, 6)
    expect(calcDailyRate(0.01, 100, 0.005, 0.20)).toBeCloseTo(0.01 + 0.20, 6) // 封顶
  })

  it('当日释放 = 有效算力 × 日化', () => {
    expect(calcDailyRelease(1000, 0.06)).toBeCloseTo(60, 6)
    expect(calcDailyRelease(0, 0.06)).toBe(0)
  })

  it('自动重启：新增算力 < 总加速算力的 80%', () => {
    expect(shouldAutoRestart(79, 100, 0.8)).toBe(true)
    expect(shouldAutoRestart(80, 100, 0.8)).toBe(false)
  })

  it('重启销毁 20% 初始算力并清零累计释放', () => {
    const r = applyRestart(1000, 0.2)
    expect(r.newInitialPower).toBe(800)
    expect(r.newReleasedPower).toBe(0)
  })

  it('2 倍出局判定', () => {
    expect(checkExit(1999, 1000, 2)).toBe(false)
    expect(checkExit(2000, 1000, 2)).toBe(true)
  })

  it('最多 20 台，按 100 算力/台截断有效算力', () => {
    const e = enforceMachineCap(2500, 100, 20)
    expect(e.allowedMachines).toBe(20)
    expect(e.cappedPower).toBe(2000)
  })

  it('nextMiningDay：整合流程（重启→释放→出局）', () => {
    const params = {
      baseDailyRate: 0.01,
      directReferrals: 10, // +5%
      perReferralBoost: 0.005,
      maxBoost: 0.20,
      maxMachines: 20,
      powerPerMachine: 100,
      restartThreshold: 0.8,
      burnRateOnRestart: 0.2,
      exitMultiple: 2
    }
    const state = { initialPower: 1000, releasedPower: 1500, activeMachines: 10 }
    // 新增算力过低 → 触发重启（1000 初始 → 烧毁 20% = 800）
    const r = nextMiningDay(params, state, 100) // todayNewPower=100 < 1000*0.8 → restart
    expect(r.needRestart).toBe(true)
    expect(r.nextState.initialPower).toBe(800)
    // 日化：基础1% + 直推10个=5% → 6%
    expect(r.dailyRate).toBeCloseTo(0.06, 6)
    // 当日释放：800 × 6% = 48
    expect(r.todayRelease).toBeCloseTo(48, 6)
    // 累计释放：重启清零后 0 + 48 < 1600（2倍） → 未出局
    expect(r.exited).toBe(false)
  })
})