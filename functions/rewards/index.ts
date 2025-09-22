/**
 * Edge Function: rewards (index.ts)
 * 结算事件入口（先实现明确部分，逐步接通数据库）
 * - eventType: 'subscribe' | 'repurchase' | 'bonus_settle' | 'mining_daily'
 * - 入参最小集（前端/测试可传）：actorId, amount, uplines(string[]), p_event_id, ts
 * 规则来源：rewardConfig（人民币）
 */
import { rewardConfig as baseConfig } from '../_shared/rewardRuntime.ts'
import { corsHeaders } from '../_shared/cors.ts'
import { computeSeeingRecipient, computePeerRecipientsOnSeeing } from '../_shared/seeingCompact.ts'
import { nextMiningDay } from '../../src/shared/utils/miningCalc.ts'

// 为本地 TypeScript 提供 Deno 类型占位，避免“找不到名称 Deno”错误（运行时仍由 Deno 环境提供）
declare const Deno: any;

// 运行时加载覆盖配置：优先 Supabase Storage(runtime-config/config.json)，否则回退 env/default
type FlatCfg = {
  SEEING_AMOUNT?: number
  PEER_LEVELS?: number
  PEER_AMOUNT?: number
  BONUS_PER_PAYMENT?: number
  MIN_BASE_RATE?: number
  MIN_PER_REF_BOOST?: number
  MIN_MAX_BOOST?: number
  MIN_RESTART_THRESH?: number
  MIN_BURN_RATE?: number
  MIN_EXIT_MULTIPLE?: number
  MIN_MAX_MACHINES?: number
  MIN_COST_PER_MACHINE?: number
}
async function loadRuntimeConfig() {
  const url = Deno?.env?.get?.('SUPABASE_URL')
  const key = Deno?.env?.get?.('SUPABASE_SERVICE_ROLE_KEY')
  let overrides: FlatCfg | null = null
  if (url && key) {
    try {
      const r = await fetch(\`\${url}/storage/v1/object/runtime-config/config.json\`, {
        headers: { apikey: key, Authorization: \`Bearer \${key}\` }
      })
      if (r.ok) overrides = await r.json()
    } catch {}
  }
  const o = overrides || {}
  const cfg = JSON.parse(JSON.stringify(baseConfig))
  if (o.SEEING_AMOUNT != null) cfg.seeing.amountPerPoint = Number(o.SEEING_AMOUNT)
  if (o.PEER_LEVELS != null) cfg.peer.levelsUp = Number(o.PEER_LEVELS)
  if (o.PEER_AMOUNT != null) cfg.peer.amountPerLevel = Number(o.PEER_AMOUNT)
  if (o.BONUS_PER_PAYMENT != null) cfg.bonus.perPaymentToPool = Number(o.BONUS_PER_PAYMENT)
  if (o.MIN_BASE_RATE != null) cfg.mining.baseDailyRate = Number(o.MIN_BASE_RATE)
  if (o.MIN_PER_REF_BOOST != null) cfg.mining.accel.directBoostPerReferral = Number(o.MIN_PER_REF_BOOST)
  if (o.MIN_MAX_BOOST != null) cfg.mining.accel.maxBoost = Number(o.MIN_MAX_BOOST)
  if (o.MIN_RESTART_THRESH != null) cfg.mining.restart.thresholdOfAcceleratedPower = Number(o.MIN_RESTART_THRESH)
  if (o.MIN_BURN_RATE != null) cfg.mining.restart.burnRateOnRestart = Number(o.MIN_BURN_RATE)
  if (o.MIN_EXIT_MULTIPLE != null) cfg.mining.exitMultiple = Number(o.MIN_EXIT_MULTIPLE)
  if (o.MIN_MAX_MACHINES != null) cfg.mining.maxMachinesPerAccount = Number(o.MIN_MAX_MACHINES)
  if (o.MIN_COST_PER_MACHINE != null) cfg.mining.power.costPerMachine = Number(o.MIN_COST_PER_MACHINE)
  return cfg as typeof baseConfig
}

type CalcRequest = {
  eventType: 'subscribe' | 'repurchase' | 'bonus_settle' | 'mining_daily'
  actorId: string
  amount?: number
  uplines?: string[] // 仅用于无DB演示：直推链从近到远
  hasNetworkIds?: string[] // 无DB场景：哪些帐号已具备网体（>=3直推付费）
  // 分红结算（全系统口径）
  newOrders?: number // 当日全系统新增单量
  eligibleUserIds?: string[] // 达标（直推≥3）的用户ID列表
  carryOver?: number // 上一日滚存金额
  // 挖矿日结（单账号载荷）
  mining?: {
    initialPower: number
    releasedPower: number
    activeMachines: number
    todayNewPower: number
    directReferrals: number
  }
  p_event_id?: string
  ts?: number
}

type Entry =
  | { type: 'peer'; to: string; amount: number; level: number; parentSeeingTo?: string }
  | { type: 'dividend_pool'; amount: number }
  | { type: 'dividend'; to: string; amount: number } // 日结对达标用户的平均分红
  | { type: 'seeing'; to: string; amount: number; note?: string }
  | { type: 'mining_release'; to: string; amount: number; rate: number }
  | { type: 'repurchase_trigger'; amount: number }

type CalcResponse = {
  ok: true
  eventType: CalcRequest['eventType']
  entries: Entry[]
  meta?: Record<string, unknown>
}

/* 串糖葫芦式平级：由见点事件触发，基于见点获奖者的直推链上行5层各发固定金额。
   注：实际计算在 handleSubscribeLike 内完成，这里去掉旧的 actor-链式平级函数以免误用。 */

function makeDividendPoolEntry(): Entry[] {
  if (!rewardConfig.bonus.enabled) return []
  return [{ type: 'dividend_pool', amount: rewardConfig.bonus.perPaymentToPool }]
}

/**
 * 见点奖（100元）归属依赖“走1留2、走2留4 … 紧缩到拥有网体者的一层”。
 * 这里先保留占位，后续通过 point_compact 流程接入，确保不误发。
 */
function seeingFromCompact(uplines: string[] = [], hasNetworkIds?: string[]): { seeing: Entry[]; recipient: string | null } {
  const none = { seeing: [], recipient: null as string | null }
  if (!rewardConfig.seeing.enabled) return none
  const recipient = computeSeeingRecipient(uplines, hasNetworkIds)
  if (!recipient) return none
  return { seeing: [{ type: 'seeing', to: recipient, amount: rewardConfig.seeing.amountPerPoint }], recipient }
}

function handleSubscribeLike(req: CalcRequest, cfg: typeof baseConfig): CalcResponse {
  const rewardConfig = cfg
  const uplines = req.uplines || []
  const entries: Entry[] = []

  // 1) 分红池
  entries.push(...makeDividendPoolEntry())

  // 2) 见点奖（紧缩归属）：仅当客户端显式传入 hasNetworkIds 时才发放，防止误发
  let seeingRecipient: string | null = null
  if (req.hasNetworkIds?.length) {
    const { seeing, recipient } = seeingFromCompact(uplines, req.hasNetworkIds)
    entries.push(...seeing)
    seeingRecipient = recipient
  }

  // 3) 平级见点（串糖葫芦）：仅当本次确有见点奖产生时触发
  let peerCount = 0
  if (rewardConfig.peer.enabled && seeingRecipient) {
    // 找到见点获奖者在 actor 的直推链中的位置 i
    const idx = uplines.findIndex(id => id === seeingRecipient)
    if (idx >= 0) {
      // 从见点获奖者的“直推开始”向上取 5 层
      const uplinesFromWinner = uplines.slice(idx + 1)
      const peer = computePeerRecipientsOnSeeing(
        uplinesFromWinner,
        undefined,
        rewardConfig.peer.levelsUp,
        rewardConfig.peer.amountPerLevel
      )
      // 映射为 Entry 并入账，并标记 parentSeeingTo
      for (const p of peer) {
        entries.push({ type: 'peer', to: p.to, amount: p.amount, level: p.level, parentSeeingTo: seeingRecipient })
      }
      peerCount = peer.length
    }
  }

  return {
    ok: true,
    eventType: req.eventType,
    entries,
    meta: {
      peerTriggered: !!seeingRecipient,
      peerCount,
      peerLevels: rewardConfig.peer.levelsUp,
      peerAmountPerLevel: rewardConfig.peer.amountPerLevel,
      seeingAmount: rewardConfig.seeing.amountPerPoint
    }
  }
}

/**
 * 日终分红（全系统口径）：
 * - 当日分红池 = carryOver + newOrders × perPaymentToPool
 * - 达标用户（直推≥3）平均分配；eligible=0 或池为0则全额滚存
 * - 金额保留两位（向下取两位），差额滚存到次日
 * - 建议定时触发：每日 00:00
 */
function handleBonusSettle(req: CalcRequest, cfg: typeof baseConfig): CalcResponse {
  const rewardConfig = cfg
  const perAdd = rewardConfig.bonus.perPaymentToPool
  const newOrders = Math.max(0, Number(req.newOrders ?? 0))
  const carryOver = Math.max(0, Number(req.carryOver ?? 0))
  const eligible = Array.from(new Set((req.eligibleUserIds || []).filter(Boolean)))
  const eligibleCount = eligible.length

  const rawPool = carryOver + newOrders * perAdd
  const poolAmount = Math.round(rawPool * 100) / 100

  const entries: Entry[] = []
  let each = 0
  let distributed = 0
  let remaining = poolAmount

  if (eligibleCount > 0 && poolAmount > 0) {
    each = Math.floor((poolAmount / eligibleCount) * 100) / 100 // 两位小数向下
    if (each > 0) {
      for (const uid of eligible) {
        entries.push({ type: 'dividend', to: uid, amount: each })
      }
      distributed = Math.round(each * eligibleCount * 100) / 100
      remaining = Math.round((poolAmount - distributed) * 100) / 100
    } else {
      remaining = poolAmount // 池太小无法分到0.01，全部滚存
    }
  } // else: 无达标或池=0，remaining 保持 poolAmount

  return {
    ok: true,
    eventType: req.eventType,
    entries,
    meta: {
      schedule: 'daily-00:00',
      perPaymentToPool: perAdd,
      newOrders,
      eligibleCount,
      poolAmount,
      distributed,
      remainingToNextDay: remaining
    }
  }
}

function handleMiningDaily(req: CalcRequest, cfg: typeof baseConfig): CalcResponse {
  const rewardConfig = cfg
  const m = req.mining
  if (!rewardConfig.mining.enabled || !m) {
    return {
      ok: true,
      eventType: req.eventType,
      entries: [],
      meta: { enabled: rewardConfig.mining.enabled, reason: m ? 'disabled' : 'missing_payload' }
    }
  }

  // 参数与状态
  const params = {
    baseDailyRate: rewardConfig.mining.baseDailyRate,
    directReferrals: m.directReferrals,
    perReferralBoost: rewardConfig.mining.accel.directBoostPerReferral,
    maxBoost: rewardConfig.mining.accel.maxBoost,
    maxMachines: rewardConfig.mining.maxMachinesPerAccount,
    powerPerMachine: rewardConfig.mining.power.costPerMachine,
    restartThreshold: rewardConfig.mining.restart.thresholdOfAcceleratedPower,
    burnRateOnRestart: rewardConfig.mining.restart.burnRateOnRestart,
    exitMultiple: rewardConfig.mining.exitMultiple
  }
  const state = {
    initialPower: m.initialPower,
    releasedPower: m.releasedPower,
    activeMachines: m.activeMachines
  }

  const r = nextMiningDay(params as any, state as any, m.todayNewPower)

  const entries: Entry[] = []
  if (r.todayRelease > 0) {
    entries.push({ type: 'mining_release', to: req.actorId, amount: r.todayRelease, rate: r.dailyRate })
  }

  return {
    ok: true,
    eventType: req.eventType,
    entries,
    meta: {
      needRestart: r.needRestart,
      exited: r.exited,
      dailyRate: r.dailyRate,
      todayRelease: r.todayRelease,
      nextState: r.nextState
    }
  }
}

/**
 * Deno serve 入口：含 CORS 与幂等占位（p_event_id）
 */
Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: { ...corsHeaders } })
  }
  try {
    const req = (await request.json()) as CalcRequest
    const cfg = await loadRuntimeConfig()
    let resp: CalcResponse
    switch (req.eventType) {
      case 'subscribe':
      case 'repurchase':
        resp = handleSubscribeLike(req, cfg)
        break
      case 'bonus_settle':
        resp = handleBonusSettle(req, cfg)
        break
      case 'mining_daily':
        resp = handleMiningDaily(req, cfg)
        break
      default:
        resp = { ok: true, eventType: req.eventType, entries: [] }
    }
    // 合并元信息，便于前端/风控对账；幂等占位回显
    const body = {
      ...resp,
      meta: {
        ...(resp.meta || {}),
        currency: cfg.currency,
        p_event_id: req.p_event_id ?? null,
        ts: req.ts ?? Date.now(),
        uplines: req.uplines?.length ?? 0
      }
    }
    return new Response(JSON.stringify(body), {
      headers: { ...corsHeaders, 'content-type': 'application/json; charset=utf-8' },
      status: 200
    })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      headers: { ...corsHeaders, 'content-type': 'application/json; charset=utf-8' },
      status: 400
    })
  }
})