<template>
  <div class="backend-entry">
    <h1>后端入口（Edge Functions）</h1>
    <p class="desc">本页用于联调与演示，调用真实 Edge Functions 接口并显示返回。</p>

    <div class="grid">
      <div v-for="(fn, idx) in functions" :key="idx" class="card">
        <h3>{{ fn.title }}</h3>
        <p class="path">/functions/v1/{{ fn.name }}</p>

        <div class="payload">
          <label>Payload (JSON)</label>
          <textarea v-model="fn.input" rows="4" />
        </div>

        <div class="actions">
          <button @click="invoke(fn)">调用</button>
        </div>

        <div class="result" v-if="fn.loading">请求中...</div>
        <pre v-else-if="fn.result">{{ pretty(fn.result) }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { callEdge } from '@/shared/services/functions'

type FnEntry = {
  name: string
  title: string
  input: string
  loading?: boolean
  result?: any
}

const demo = (obj: any) => JSON.stringify(obj, null, 2)

const functions = reactive<FnEntry[]>([
  { name: 'auth/login', title: 'auth/login', input: demo({ username: 'demo', password: '123456' }) },
  { name: 'auth/register', title: 'auth/register', input: demo({ username: 'u001', password: '123456', inviteCode: 'ABCDEF' }) },
  { name: 'auth/subscribe', title: 'auth/subscribe', input: demo({ plan: 'member', payMethod: 'wallet' }) },
  { name: 'rewards', title: 'rewards/index', input: demo({ action: 'simulate', userId: 'U1000' }) },
  { name: 'transfer', title: 'transfer/index', input: demo({ from: 'U1000', to: 'U2000', amount: 1 }) },
  { name: 'earnings/settle', title: 'earnings/settle', input: demo({ date: '2025-09-01' }) },
  { name: 'chat/expire-clean', title: 'chat/expire-clean', input: demo({ dryRun: true }) },
])

function pretty(v: any) {
  try {
    return typeof v === 'string' ? v : JSON.stringify(v, null, 2)
  } catch {
    return String(v)
  }
}

async function invoke(fn: FnEntry) {
  fn.loading = true
  fn.result = null
  try {
    const payload = fn.input ? JSON.parse(fn.input) : undefined
    const res = await callEdge(fn.name, payload)
    fn.result = res
  } catch (e: any) {
    fn.result = { ok: false, error: e?.message || String(e) }
  } finally {
    fn.loading = false
  }
}
</script>

<style scoped>
.backend-entry { padding: 16px; }
.desc { color: #666; margin-bottom: 16px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 12px; }
.card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; background: #fff; }
.path { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #555; }
.payload textarea { width: 100%; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.actions { margin-top: 8px; }
.actions button { padding: 6px 10px; border: none; border-radius: 4px; background: #2563eb; color: #fff; cursor: pointer; }
.actions button:hover { background: #1d4ed8; }
.result { margin-top: 8px; color: #444; }
pre { white-space: pre-wrap; word-break: break-word; background: #f8fafc; padding: 8px; border-radius: 6px; }
</style>