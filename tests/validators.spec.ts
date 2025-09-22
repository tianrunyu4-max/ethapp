import { describe, it, expect } from 'vitest'
import { validateInviteCode } from '@/shared/utils/validators'

describe('validateInviteCode', () => {
  it('accepts 6-10 alphanumeric', () => {
    expect(validateInviteCode('ABC123')).toBe(true)
    expect(validateInviteCode('a1b2C3d4')).toBe(true)
    expect(validateInviteCode('Z9Y8X7W6V5')).toBe(true)
  })
  it('rejects invalid patterns', () => {
    expect(validateInviteCode('ABC12')).toBe(false) // < 6
    expect(validateInviteCode('A'.repeat(11))).toBe(false) // > 10
    expect(validateInviteCode('ABC-123')).toBe(false) // non-alphanumeric
  })
})