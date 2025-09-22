/**
 * Edge Function: chat-admin (DB-first with storage fallback)
 */
import { corsHeaders } from '../_shared/cors.ts'
import { hasDb, restSelect, restUpsert, restTruncate } from '../_shared/db.ts'

declare const Deno: any

type Room = { id: string; name: string; muted: boolean; created_at?: string }

const BUCKET = 'admin-data'
const ROOMS_OBJ = 'rooms.json'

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
async function loadRoomsFromStorage(): Promise<Room[]> {
  const s = supa(); if (!s) return []
  const { url, key } = s
  const r = await fetch(`${url}/storage/v1/object/${BUCKET}/${ROOMS_OBJ}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
  if (!r.ok) return []
  try { return (await r.json()) as Room[] } catch { return [] }
}
async function saveRoomsToStorage(list: Room[]): Promise<boolean> {
  const s = supa(); if (!s) return false
  const { url, key } = s
  await ensureBucket(url, key)
  const up = await fetch(`${url}/storage/v1/object/${BUCKET}/${ROOMS_OBJ}`, {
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
        const r = await restSelect<Room>('chat_rooms_admin', { limit, offset, q })
        if (r.ok) return ok({ list: r.data })
      }
      const list = await loadRoomsFromStorage()
      const flt = q ? list.filter(x => (x.name||'').toLowerCase().includes(q.toLowerCase())) : list
      return ok({ list: flt.slice(offset, offset + limit) })
    }

    const ADMIN_TOKEN = Deno?.env?.get?.('ADMIN_TOKEN') || ''
    const token = req.headers.get('x-admin-token') || ''
    if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) return ok({ error: 'unauthorized' }, 401)

    if (req.method === 'POST') {
      const body = (await req.json()) as { list: Room[] }
      const list = (body?.list || []).map(r => ({ ...r, created_at: r.created_at || new Date().toISOString() }))
      if (hasDb()) {
        const r = await restUpsert('chat_rooms_admin', list)
        if (r.ok) return ok({ ok: true })
      }
      const done = await saveRoomsToStorage(list)
      return ok({ ok: done }, done ? 200 : 500)
    }
    if (req.method === 'DELETE') {
      if (hasDb()) {
        const r = await restTruncate('chat_rooms_admin')
        if (r.ok) return ok({ ok: true })
      }
      const done = await saveRoomsToStorage([])
      return ok({ ok: done }, done ? 200 : 500)
    }
    return ok({ error: 'method_not_allowed' }, 405)
  } catch (e) {
    return ok({ error: String(e) }, 500)
  }
})