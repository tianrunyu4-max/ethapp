import { describe, it, expect } from 'vitest'
import { computeSeeingRecipient } from '../functions/_shared/seeingCompact'

describe('seeingCompact - computeSeeingRecipient', () => {
  it('无人具备网体 -> 不发', () => {
    const uplines = ['U1', 'U2', 'U3', 'U4', 'U5']
    const hasNet: string[] = []
    expect(computeSeeingRecipient(uplines, hasNet)).toBeNull()
  })

  it('首层具备网体 -> 第一层获得', () => {
    const uplines = ['U1', 'U2', 'U3']
    const hasNet = ['U1', 'U9']
    expect(computeSeeingRecipient(uplines, hasNet)).toBe('U1')
  })

  it('中间层具备网体 -> 该层获得', () => {
    const uplines = ['U1', 'U2', 'U3', 'U4']
    const hasNet = ['U3']
    expect(computeSeeingRecipient(uplines, hasNet)).toBe('U3')
  })

  it('远端具备网体 -> 远端第一位获得', () => {
    const uplines = ['A', 'B', 'C', 'D']
    const hasNet = ['D', 'X']
    expect(computeSeeingRecipient(uplines, hasNet)).toBe('D')
  })

  it('链路包含空位/无效ID -> 跳过空位继续查找', () => {
    const uplines = [null as any, '', 'U2', undefined as any, 'U4']
    const hasNet = ['U4']
    expect(computeSeeingRecipient(uplines, hasNet)).toBe('U4')
  })

  it('无链路 -> 不发', () => {
    expect(computeSeeingRecipient([], ['U1'])).toBeNull()
  })
})