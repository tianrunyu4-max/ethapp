// 纯前端奖励计算工具：向上N级，每级固定奖励（默认：5级，每级2U，总计最多10U）
export interface Payout {
  userId: string
  level: number // 第几级（1 为直推）
  amount: number
}

/**
 * 计算向上链路的奖励分配
 * @param uplineIds 从被触发用户开始，向上的邀请人 ID 列表（第一个为直推人）
 * @param maxLevels 最多返利层级（默认 5）
 * @param perLevelAmount 每级固定返利金额（默认 2U）
 * 规则：
 * - 只取自下而上第 1..maxLevels 个“唯一的”上级（跳过空/重复）
 * - 出现自引用/环时，后续重复 ID 将被跳过
 * - 列表不足 maxLevels 时，以实际人数为准
 */
export function computeLevelRewards(
  uplineIds: (string | null | undefined)[],
  maxLevels = 5,
  perLevelAmount = 2
): Payout[] {
  const payouts: Payout[] = []
  const seen = new Set<string>()
  let level = 1
  for (const idRaw of uplineIds) {
    if (level > maxLevels) break
    const id = (idRaw || '').trim()
    if (!id) continue
    if (seen.has(id)) continue
    seen.add(id)
    payouts.push({ userId: id, level, amount: perLevelAmount })
    level++
  }
  return payouts
}

/**
 * 汇总奖励金额
 */
export function sumRewards(payouts: Payout[]): number {
  return payouts.reduce((acc, p) => acc + (Number.isFinite(p.amount) ? p.amount : 0), 0)
}