/**
 * Edge Function: tx-admin (DB-first with storage fallback)
 */
import { corsHeaders } from '../_shared/cors.ts'
import { hasDb, restSelect, restUpsert, restTruncate } from '../_shared/db.ts'

declare const Deno: any

type Tx = { id: string; user: string; type: string; amount: number; status: string; time: string }

const BUCKET = 'admin-data'
const TXS_OBJ = 'txs.json'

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
async function loadTxsFromStorage(): Promise<Tx[]> {
  const s = supa(); if (!s) return []
  const { url, key } = s
  const r = await fetch(`${url}/storage/v1/object/${BUCKET}/${TXS_OBJ}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
  if (!r.ok) return []
  try { return (await r.json()) as Tx[] } catch { return [] }
}
async function saveTxsToStorage(list: Tx[]): Promise<boolean> {
  const s = supa(); if (!s) return false
  const { url, key } = s
  await ensureBucket(url, key)
  const up = await fetch(`${url}/storage/v1/object/${BUCKET}/${TXS_OBJ}`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json', 'x-upsert': 'true' },
    body: JSON.stringify(list || [])
  })
  return up.ok
}

function ok(data: any, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'content-type': 'application/json; charset=utf-8' } })
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return ok('ok')
  const urlObj = new URL(req.url)
  const limit = Number(urlObj.searchParams.get('limit') || '20')
  const offset = Number(urlObj.searchParams.get('offset') || '0')
  const q = urlObj.searchParams.get('q') || undefined

  try {
    if (req.method === 'GET') {
      if (hasDb()) {
        const r = await restSelect<Tx>('transactions_admin', { limit, offset, q, order: 'time.desc' })
        if (r.ok) return ok({ list: r.data })
      }
      const list = await loadTxsFromStorage()
      const flt = q ? list.filter(x => (x.user||'').toLowerCase().includes(q.toLowerCase())) : list
      return ok({ list: flt.slice(offset, offset + limit) })
    }

    const ADMIN_TOKEN = Deno?.env?.get?.('ADMIN_TOKEN') || ''
    const token = req.headers.get('x-admin-token') || ''
    if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) return ok({ error: 'unauthorized' }, 401)

    if (req.method === 'POST') {
      const body = (await req.json()) as { list: Tx[] }
      const list = (body?.list || []).map(t => ({ ...t, time: t.time || new Date().toISOString() }))
      if (hasDb()) {
        const r = await restUpsert('transactions_admin', list)
        if (r.ok) return ok({ ok: true })
      }
      const done = await saveTxsToStorage(list)
      return ok({ ok: done }, done ? 200 : 500)
    }
    if (req.method === 'DELETE') {
      if (hasDb()) {
        const r = await restTruncate('transactions_admin')
        if (r.ok) return ok({ ok: true })
      }
      const done = await saveTxsToStorage([])
      return ok({ ok: done }, done ? 200 : 500)
    }
    return ok({ error: 'method_not_allowed' }, 405)
  } catch (e) {
    return ok({ error: String(e) }, 500)
  }
})