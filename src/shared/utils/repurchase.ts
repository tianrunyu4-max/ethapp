import { rewardConfig } from './rewardConfig'
import { computeLevelRewards, sumRewards } from './rewardCalc'

/**
 * 复购相关纯函数（前端/后端可共用的参数化逻辑）
 * 规则摘录：
 * - 复购触发：累计收益达到 2000 元（含等于）即触发一次复购，金额 200 元，分配按“见点100 + 平级5×10”
 * - 平级：按直推链向上精确5层，每层固定10元；不找网体
 * - 见点：本次复购视作产生一个活跃点位，见点100元发给直推第一层（若存在）
 */

export function shouldTriggerRepurchase(totalEarnings: number, threshold = rewardConfig.repurchase.triggerByTotalEarnings): boolean {
  return totalEarnings >= threshold
}

export type RepurchasePayout = {
  to: string
  amount: number
  type: 'seeing' | 'peer'
  level?: number // peer的层级（1~5）
}

export type RepurchaseResult = {
  amount: number // 200
  payouts: RepurchasePayout[]
  totalPayout: number // 见点+平级合计（应为 100 + 5*10 = 150；剩余50进入分红池由其他模块处理）
}

/**
 * 构建复购分润：见点100（第一直推），平级5×10（直推链向上1~5层）
 * - uplineIds[0] 代表直推1层
 */
export function buildRepurchasePayouts(uplineIds: (string | null | undefined)[], cfg = rewardConfig) : RepurchaseResult {
  const amount = cfg.repurchase.amount // 200
  const res: RepurchasePayout[] = []

  // 见点：直推1层
  const first = (uplineIds && uplineIds[0]) || null
  if (first) {
    res.push({ to: String(first), amount: cfg.seeing.amountPerPoint, type: 'seeing' })
  }

  // 平级：向上最多 5 层（不找网体），遇到空位跳过但继续向上，直至发满或链条结束
  const peerLevels = cfg.peer.levelsUp
  const perLevel = cfg.peer.amountPerLevel
  let assigned = 0
  for (let i = 0; i < (uplineIds?.length ?? 0) && assigned < peerLevels; i++) {
    const to = uplineIds?.[i]
    if (!to) continue
    assigned++
    res.push({ to: String(to), amount: perLevel, type: 'peer', level: assigned })
  }

  const totalPayout = res.reduce((s, p) => s + p.amount, 0)
  return { amount, payouts: res, totalPayout }
}

/**
 * DEMO：将复购等价为一次“订阅型订单”进行平级计算（保留以与现有 computeLevelRewards 对齐的能力）
 * 注意：computeLevelRewards 仅计算平级部分；见点需单独加上
 */
export function buildPeerOnlyWithCompute(uplineIds: (string | null | undefined)[], cfg = rewardConfig) {
  const payouts = computeLevelRewards(uplineIds, cfg.peer.levelsUp, cfg.peer.amountPerLevel)
  return { payouts, total: sumRewards(payouts) }
}