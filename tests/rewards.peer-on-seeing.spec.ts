import { describe, it, expect } from 'vitest'
import { computeSeeingRecipient, computePeerRecipientsOnSeeing } from '../functions/_shared/seeingCompact'

/**
 * 串糖葫芦式平级：一次见点事件，仅沿“见点获奖者”的直推链向上最多5人，各2U。
 * 这里使用纯函数进行验证，不依赖后端环境。
 */

describe('peer-on-seeing (串糖葫芦 - 直推链上5层各2U)', () => {
  it('获奖者=U3：平级应从U4开始，链不足5层则按实际层数发', () => {
    const uplines = ['U1','U2','U3','U4','U5','U6'] // 从actor向上：直推=U1，…更远
    const hasNet = ['U3']                            // 见点归属=最近有网体者 U3
    const recipient = computeSeeingRecipient(uplines, hasNet)
    expect(recipient).toBe('U3')

    // 见点获奖者=U3，其直推链上行从 U4 开始（U4, U5, U6），只有3层 -> 仅3条平级
    const fromWinner = uplines.slice(uplines.findIndex(id => id === recipient) + 1)
    const peer = computePeerRecipientsOnSeeing(fromWinner, undefined, 5, 2)
    expect(peer.map(p => ({ to: p.to, level: p.level, amount: p.amount }))).toEqual([
      { to: 'U4', level: 1, amount: 2 },
      { to: 'U5', level: 2, amount: 2 },
      { to: 'U6', level: 3, amount: 2 },
    ])
  })

  it('获奖者=U1：平级应从U2开始，最多5层各2U', () => {
    const uplines = ['U1','U2','U3','U4','U5','U6','U7'] // 有足够的层
    const hasNet = ['U1']
    const recipient = computeSeeingRecipient(uplines, hasNet)
    expect(recipient).toBe('U1')

    const fromWinner = uplines.slice(uplines.findIndex(id => id === recipient) + 1)
    const peer = computePeerRecipientsOnSeeing(fromWinner, undefined, 5, 2)
    expect(peer.map(p => p.to)).toEqual(['U2','U3','U4','U5','U6'])
    expect(peer.every(p => p.amount === 2)).toBe(true)
    expect(peer.map(p => p.level)).toEqual([1,2,3,4,5])
  })

  it('无见点获奖者：不应触发平级（此处仅验证 recipient=null）', () => {
    const uplines = ['U1','U2','U3']
    const hasNet: string[] = [] // 无人成网
    const recipient = computeSeeingRecipient(uplines, hasNet)
    expect(recipient).toBeNull()
    // 若在后端流程中，将不会调用 computePeerRecipientsOnSeeing
  })
})