/**
 * Minimal PostgREST client helpers for Supabase REST (service role).
 * We use service role key (server-side only).
 */
declare const Deno: any;

export type RestRes<T> = { ok: boolean; data?: T; status: number; error?: string }

function env(k: string) {
  try { return Deno?.env?.get?.(k) } catch { return undefined }
}

export function hasDb() {
  return env('ADMIN_USE_DB') === '1' && !!env('SUPABASE_URL') && !!env('SUPABASE_SERVICE_ROLE_KEY')
}

function base() {
  const url = env('SUPABASE_URL')?.replace(/\/$/, '') || ''
  const key = env('SUPABASE_SERVICE_ROLE_KEY') || ''
  return { url, key }
}

export async function restSelect<T>(table: string, query: { limit?: number; offset?: number; q?: string; order?: string } = {}): Promise<RestRes<T[]>> {
  const { url, key } = base()
  if (!url || !key) return { ok: false, status: 400, error: 'missing_supabase' }
  const params: string[] = []
  // simple ilike on name fields
  if (query.q) {
    if (table === 'users_admin') params.push(`name=ilike.*${encodeURIComponent(query.q)}*`)
    else if (table === 'chat_rooms_admin') params.push(`name=ilike.*${encodeURIComponent(query.q)}*`)
    else if (table === 'transactions_admin') params.push(`user=ilike.*${encodeURIComponent(query.q)}*`)
  }
  const qp = params.length ? '?' + params.join('&') : ''
  const headers: Record<string,string> = { apikey: key, Authorization: `Bearer ${key}` }
  if (query.limit != null || query.offset != null) {
    const from = Math.max(0, Number(query.offset||0))
    const to = from + Math.max(1, Number(query.limit || 20)) - 1
    headers.Range = `${from}-${to}`
  }
  const order = query.order || (table === 'transactions_admin' ? 'time.desc' : 'created_at.desc')
  const r = await fetch(`${url}/rest/v1/${table}?select=*&order=${order}${qp}`, { headers })
  if (!r.ok) return { ok: false, status: r.status, error: await r.text().catch(()=>r.statusText) }
  const data = await r.json().catch(()=>[])
  return { ok: true, status: 200, data }
}

export async function restUpsert<T extends Record<string, any>>(table: string, rows: T[]): Promise<RestRes<null>> {
  const { url, key } = base()
  if (!url || !key) return { ok: false, status: 400, error: 'missing_supabase' }
  const r = await fetch(`${url}/rest/v1/${table}`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'content-type': 'application/json', Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify(rows || [])
  })
  if (!r.ok) return { ok: false, status: r.status, error: await r.text().catch(()=>r.statusText) }
  return { ok: true, status: 200 }
}

export async function restTruncate(table: string): Promise<RestRes<null>> {
  const { url, key } = base()
  if (!url || !key) return { ok: false, status: 400, error: 'missing_supabase' }
  // delete all rows
  const r = await fetch(`${url}/rest/v1/${table}?select=id`, {
    method: 'DELETE',
    headers: { apikey: key, Authorization: `Bearer ${key}` }
  })
  if (!r.ok) return { ok: false, status: r.status, error: await r.text().catch(()=>r.statusText) }
  return { ok: true, status: 200 }
}