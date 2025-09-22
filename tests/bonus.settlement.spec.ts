import { describe, it, expect } from 'vitest'
import { addPaymentToPool, settle, dateKey } from '@/shared/utils/bonusCalc'

function d(y: number, m: number, day: number, h = 0, min = 0, s = 0) {
  return new Date(y, m - 1, day, h, min, s)
}

describe('bonus settlement (perPayment 7, settle 00:00, dividend days 1/3/5/7, split by team daily new performance)', () => {
  it('同日多笔：每笔+7，累计到当日池', () => {
    let pool: Record<string, number> = {}
    const day = d(2025, 9, 1, 10) // 周一
    pool = addPaymentToPool(pool, day)
    pool = addPaymentToPool(pool, day)
    const key = dateKey(day)
    expect(pool[key]).toBe(14)
  })

  it('非分红日：不分配，仅滚存', () => {
    let pool: Record<string, number> = {}
    const tue = d(2025, 9, 2, 12) // 周二（非 1/3/5/7）
    pool = addPaymentToPool(pool, tue)
    const r = settle(pool, tue, { T1: 100 }, undefined as any)
    expect(r.isDividendDay).toBe(false)
    expect(r.allocations.length).toBe(0)
    expect(r.remainingToNextDay).toBe(7)
  })

  it('分红日：按团队当日新增业绩占比分配，保留两位小数；误差滚存', () => {
    let pool: Record<string, number> = {}
    const mon = d(2025, 9, 1, 11) // 周一
    // 三笔支付 → 21
    pool = addPaymentToPool(pool, mon)
    pool = addPaymentToPool(pool, mon)
    pool = addPaymentToPool(pool, mon)

    const perf = { A: 100, B: 50 } // A:2/3, B:1/3
    const r = settle(pool, mon, perf, undefined as any)
    expect(r.isDividendDay).toBe(true)
    // A: 14.00，B: 7.00 （21 * 2/3 = 14；21 * 1/3 = 7）
    const a = r.allocations.find(x => x.teamId === 'A')!.amount
    const b = r.allocations.find(x => x.teamId === 'B')!.amount
    expect(a).toBeCloseTo(14, 2)
    expect(b).toBeCloseTo(7, 2)
    // 精度误差基本为 0
    expect(r.remainingToNextDay).toBeCloseTo(0, 6)
  })

  it('0业绩：当日池滚存，不发放', () => {
    let pool: Record<string, number> = {}
    const wed = d(2025, 9, 3, 9) // 周三（分红日）
    pool = addPaymentToPool(pool, wed) // 7
    const r = settle(pool, wed, { }, undefined as any)
    expect(r.isDividendDay).toBe(true)
    expect(r.allocations.length).toBe(0)
    expect(r.remainingToNextDay).toBe(7)
  })
})