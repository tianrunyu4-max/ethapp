import { describe, it, expect } from 'vitest'
import { rewardConfig } from '@/shared/utils/rewardConfig'
import { shouldTriggerRepurchase, buildRepurchasePayouts, buildPeerOnlyWithCompute } from '@/shared/utils/repurchase'

describe('repurchase', () => {
  it('shouldTriggerRepurchase: 达到阈值(2000)或更高触发', () => {
    expect(shouldTriggerRepurchase(1999, rewardConfig.repurchase.triggerByTotalEarnings)).toBe(false)
    expect(shouldTriggerRepurchase(2000, rewardConfig.repurchase.triggerByTotalEarnings)).toBe(true)
    expect(shouldTriggerRepurchase(2500, rewardConfig.repurchase.triggerByTotalEarnings)).toBe(true)
  })

  it('buildRepurchasePayouts: 见点15给直推1层 + 平级5×1.5沿直推链', () => {
    const upline = ['U1', 'U2', 'U3', 'U4', 'U5', 'U6']
    const r = buildRepurchasePayouts(upline, rewardConfig)
    // 金额
    expect(r.amount).toBe(200)
    // 见点（第一层）
    const seeing = r.payouts.find(p => p.type === 'seeing')
    expect(seeing?.to).toBe('U1')
    expect(seeing?.amount).toBe(15)
    // 平级5×10（1~5层）
    const peers = r.payouts.filter(p => p.type === 'peer').sort((a, b) => (a.level || 0) - (b.level || 0))
    expect(peers.length).toBe(5)
    peers.forEach((p, idx) => {
      expect(p.to).toBe(upline[idx])
      expect(p.amount).toBe(1.5)
      expect(p.level).toBe(idx + 1)
    })
    // 合计
    expect(r.totalPayout).toBe(22.5) // 15 + 5*1.5
  })

  it('buildPeerOnlyWithCompute: 仅平级合计 = 5×1.5', () => {
    const upline = ['U1', 'U2', 'U3', 'U4', 'U5', 'U6']
    const r = buildPeerOnlyWithCompute(upline, rewardConfig)
    expect(r.payouts.length).toBe(5)
    expect(r.total).toBe(7.5)
  })

  it('短链条：不足5层时按实际层数发放', () => {
    const upline = ['U1', 'U2'] // 仅两层
    const r = buildRepurchasePayouts(upline, rewardConfig)
    // seeing + 两层peer
    expect(r.payouts.length).toBe(1 /* seeing */ + 2 /* peer */)
    expect(r.totalPayout).toBe(15 + 2 * 1.5) // 18
  })

  it('无直推：不产生见点，仅平级沿链发放', () => {
    const upline = [null, 'U2', 'U3']
    const r = buildRepurchasePayouts(upline, rewardConfig)
    expect(r.payouts.find(p => p.type === 'seeing')).toBeUndefined()
    const peers = r.payouts.filter(p => p.type === 'peer')
    expect(peers.length).toBe(2) // 从第二项开始有ID
    expect(r.totalPayout).toBe(3) // 仅平级（2*1.5）
  })
})