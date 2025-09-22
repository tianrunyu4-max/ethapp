/**
 * Edge Function: users-admin (DB-first with storage fallback)
 */
import { corsHeaders } from '../_shared/cors.ts'
import { hasDb, restSelect, restUpsert, restTruncate } from '../_shared/db.ts'

declare const Deno: any

type UserLite = { id: string; name: string; level: 'normal'|'member'|'vip'; inviter_id?: string|null; created_at?: string }

const BUCKET = 'admin-data'
const USERS_OBJ = 'users.json'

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
async function loadUsersFromStorage(): Promise<UserLite[]> {
  const s = supa(); if (!s) return []
  const { url, key } = s
  const r = await fetch(`${url}/storage/v1/object/${BUCKET}/${USERS_OBJ}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
  if (!r.ok) return []
  try { return (await r.json()) as UserLite[] } catch { return [] }
}
async function saveUsersToStorage(list: UserLite[]): Promise<boolean> {
  const s = supa(); if (!s) return false
  const { url, key } = s
  await ensureBucket(url, key)
  const up = await fetch(`${url}/storage/v1/object/${BUCKET}/${USERS_OBJ}`, {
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
        const r = await restSelect<UserLite>('users_admin', { limit, offset, q })
        if (r.ok) return ok({ list: r.data })
        // fallthrough to storage if db failed
      }
      const list = await loadUsersFromStorage()
      // apply naive filter/pagination for storage
      const flt = q ? list.filter(x => (x.name||'').toLowerCase().includes(q.toLowerCase())) : list
      return ok({ list: flt.slice(offset, offset + limit) })
    }

    const ADMIN_TOKEN = Deno?.env?.get?.('ADMIN_TOKEN') || ''
    const token = req.headers.get('x-admin-token') || ''
    if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) return ok({ error: 'unauthorized' }, 401)

    if (req.method === 'POST') {
      const body = (await req.json()) as { list: UserLite[] }
      const list = (body?.list || []).map(u => ({ ...u, created_at: u.created_at || new Date().toISOString() }))
      if (hasDb()) {
        const r = await restUpsert('users_admin', list)
        if (r.ok) return ok({ ok: true })
      }
      const done = await saveUsersToStorage(list)
      return ok({ ok: done }, done ? 200 : 500)
    }
    if (req.method === 'DELETE') {
      if (hasDb()) {
        const r = await restTruncate('users_admin')
        if (r.ok) return ok({ ok: true })
      }
      const done = await saveUsersToStorage([])
      return ok({ ok: done }, done ? 200 : 500)
    }
    return ok({ error: 'method_not_allowed' }, 405)
  } catch (e) {
    return ok({ error: String(e) }, 500)
  }
})