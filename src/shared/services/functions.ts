/**
 * Edge Functions 调用统一封装
 * - 基于 import.meta.env.VITE_SUPABASE_URL，回退本地 http://localhost:54321
 * - 统一走 /functions/v1/{name}
 * - 默认 POST JSON，可传自定义 init 覆盖
 */
export type EdgeResponse<T = unknown> = {
  ok: boolean
  status: number
  data?: T
  error?: any
}

function baseUrl() {
  const u = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined
  return (u && u.replace(/\/+$/, '')) || 'http://localhost:54321'
}

export async function callEdge<T = any>(
  name: string,
  payload?: any,
  init?: RequestInit
): Promise<EdgeResponse<T>> {
  const url = `${baseUrl()}/functions/v1/${name.replace(/^\/+/, '')}`
  const hasBody = payload !== undefined && payload !== null
  const reqInit: RequestInit = {
    method: hasBody ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {})
    },
    ...(init || {}),
    body: hasBody ? JSON.stringify(payload) : undefined
  }
  try {
    const res = await fetch(url, reqInit)
    const ct = res.headers.get('content-type') || ''
    const isJson = ct.includes('application/json')
    const body = isJson ? await res.json() : await res.text()
    return res.ok
      ? { ok: true, status: res.status, data: body as T }
      : { ok: false, status: res.status, error: body }
  } catch (e) {
    return { ok: false, status: 0, error: e }
  }
}