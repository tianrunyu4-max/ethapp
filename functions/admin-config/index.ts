/**
 * Edge Function: admin-config
 * 统一运行参数读取/保存（前端与后端共用）
 * - GET  /functions/v1/admin-config       读取当前运行配置（从 Supabase Storage: runtime-config/config.json）
 * - POST /functions/v1/admin-config       保存配置（需 ADMIN_TOKEN）
 * 存储失败时回退到 ENV 默认（仅GET可用）
 */
import { corsHeaders } from '../_shared/cors.ts'
import { rewardConfig as defaults } from '../_shared/rewardConfig.ts'

// Deno env 占位
declare const Deno: any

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

const BUCKET = 'runtime-config'
const OBJECT = 'config.json'

function envNum(key: string, fb?: number) {
  const v = Deno?.env?.get?.(key)
  if (v == null || v === '') return fb
  const n = Number(v)
  return Number.isFinite(n) ? n : fb
}

function buildFromEnv(): FlatCfg {
  return {
    SEEING_AMOUNT: envNum('SEEING_AMOUNT', defaults.seeing.amountPerPoint),
    PEER_LEVELS: envNum('PEER_LEVELS', defaults.peer.levelsUp),
    PEER_AMOUNT: envNum('PEER_AMOUNT', defaults.peer.amountPerLevel),
    BONUS_PER_PAYMENT: envNum('BONUS_PER_PAYMENT', defaults.bonus.perPaymentToPool),
    MIN_BASE_RATE: envNum('MIN_BASE_RATE', defaults.mining.baseDailyRate),
    MIN_PER_REF_BOOST: envNum('MIN_PER_REF_BOOST', defaults.mining.accel.directBoostPerReferral),
    MIN_MAX_BOOST: envNum('MIN_MAX_BOOST', defaults.mining.accel.maxBoost),
    MIN_RESTART_THRESH: envNum('MIN_RESTART_THRESH', defaults.mining.restart.thresholdOfAcceleratedPower),
    MIN_BURN_RATE: envNum('MIN_BURN_RATE', defaults.mining.restart.burnRateOnRestart),
    MIN_EXIT_MULTIPLE: envNum('MIN_EXIT_MULTIPLE', defaults.mining.exitMultiple),
    MIN_MAX_MACHINES: envNum('MIN_MAX_MACHINES', defaults.mining.maxMachinesPerAccount),
    MIN_COST_PER_MACHINE: envNum('MIN_COST_PER_MACHINE', defaults.mining.power.costPerMachine)
  }
}

function supa() {
  const url = Deno?.env?.get?.('SUPABASE_URL')
  const key = Deno?.env?.get?.('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) return null
  return { url, key }
}

async function ensureBucket(url: string, key: string) {
  await fetch(`${url}/storage/v1/bucket`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ name: BUCKET, public: false })
  }).catch(() => {})
}

async function loadFromStorage(): Promise<FlatCfg | null> {
  const s = supa()
  if (!s) return null
  const { url, key } = s
  const r = await fetch(`${url}/storage/v1/object/${BUCKET}/${OBJECT}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }
  })
  if (!r.ok) return null
  try { return (await r.json()) as FlatCfg } catch { return null }
}

async function saveToStorage(cfg: FlatCfg): Promise<boolean> {
  const s = supa()
  if (!s) return false
  const { url, key } = s
  await ensureBucket(url, key)
  const up = await fetch(`${url}/storage/v1/object/${BUCKET}/${OBJECT}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'content-type': 'application/json',
      'x-upsert': 'true'
    },
    body: JSON.stringify(cfg)
  })
  return up.ok
}

function ok(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'content-type': 'application/json; charset=utf-8' }
  })
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return ok('ok')
  try {
    if (req.method === 'GET') {
      const store = await loadFromStorage()
      const body = { source: store ? 'storage' : 'env', config: store ?? buildFromEnv() }
      return ok(body, 200)
    }

    if (req.method === 'POST') {
      const ADMIN_TOKEN = Deno?.env?.get?.('ADMIN_TOKEN') || ''
      const token = req.headers.get('x-admin-token') || ''
      if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) {
        return ok({ error: 'unauthorized' }, 401)
      }
      const payload = (await req.json()) as FlatCfg
      const saved = await saveToStorage(payload)
      return ok({ ok: saved, saved }, saved ? 200 : 500)
    }

    return ok({ error: 'method_not_allowed' }, 405)
  } catch (e) {
    return ok({ error: String(e) }, 500)
  }
})