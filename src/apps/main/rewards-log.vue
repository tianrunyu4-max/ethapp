<script setup lang="ts">
import { ref, computed } from 'vue'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

const mode = ref<'online' | 'paste'>('paste')
const eventType = ref<'subscribe' | 'repurchase' | 'bonus_settle' | 'mining_daily'>('bonus_settle')
const payload = ref<any>({
  eventType: 'bonus_settle',
  actorId: 'SYSTEM',
  newOrders: 0,
  eligibleUserIds: [],
  carryOver: 0
})
const pasteJson = ref<string>('')

const loading = ref(false)
const error = ref<string>('')
const resp = ref<any>(null)

/* 历史记录（localStorage）+ 过滤 + 导出CSV */
const HISTORY_KEY = 'rewards_log_history_v1'
type HistoryItem = {
  ts: number
  mode: 'online' | 'paste'
  eventType: string
  request?: any
  response: any
}
function loadHistory(): HistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]') as HistoryItem[]
  } catch { return [] }
}
function saveHistory(list: HistoryItem[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 50)))
}
const history = ref<HistoryItem[]>(loadHistory())

function addToHistory(modeVal: 'online' | 'paste', req: any, res: any) {
  const item: HistoryItem = { ts: Date.now(), mode: modeVal, eventType: (req?.eventType || res?.eventType || 'unknown'), request: req, response: res }
  history.value = [item, ...history.value].slice(0, 50)
  saveHistory(history.value)
}
function clearHistory() {
  history.value = []
  saveHistory(history.value)
}

const filterType = ref<'all' | 'subscribe' | 'repurchase' | 'bonus_settle' | 'mining_daily'>('all')
const keyword = ref('')
const filteredHistory = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return history.value.filter(h => {
    const typeOk = filterType.value === 'all' ? true : h.eventType === filterType.value
    if (!kw) return typeOk
    const blob = JSON.stringify(h.response).toLowerCase() + ' ' + JSON.stringify(h.request || {}).toLowerCase()
    return typeOk && blob.includes(kw)
  })
})

// 分页
const page = ref(1)
const pageSize = ref(10)
const totalPages = computed(() => {
  const n = Math.max(1, Math.ceil(filteredHistory.value.length / pageSize.value || 1))
  return n
})
const pagedHistory = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredHistory.value.slice(start, start + pageSize.value)
})
function goPage(n: number) {
  if (n < 1) n = 1
  if (n > totalPages.value) n = totalPages.value
  page.value = n
}
function prevPage() { goPage(page.value - 1) }
function nextPage() { goPage(page.value + 1) }

function exportCSV() {
  const rows = [
    ['ts', 'mode', 'eventType', 'entries', 'meta']
  ]
  for (const h of filteredHistory.value) {
    const ent = JSON.stringify(h.response?.entries || [])
    const meta = JSON.stringify(h.response?.meta || {})
    rows.push([new Date(h.ts).toISOString(), h.mode, h.eventType, ent, meta])
  }
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'rewards-log.csv'
  a.click()
  URL.revokeObjectURL(url)
}

function setTemplate(t: string) {
  if (t === 'bonus') {
    eventType.value = 'bonus_settle'
    payload.value = { eventType: 'bonus_settle', actorId: 'SYSTEM', newOrders: 120, eligibleUserIds: ['U1','U2'], carryOver: 0 }
  } else if (t === 'seeing') {
    eventType.value = 'subscribe'
    payload.value = { eventType: 'subscribe', actorId: 'W', uplines: ['U1','U2','U3','U4','U5'], hasNetworkIds: ['U3'] }
  } else if (t === 'mining') {
    eventType.value = 'mining_daily'
    payload.value = { eventType: 'mining_daily', actorId: 'USER_X', mining: { initialPower: 1000, releasedPower: 150, activeMachines: 10, todayNewPower: 100, directReferrals: 10 } }
  }
}

async function callOnline() {
  error.value = ''
  resp.value = null
  if (!supabaseUrl || !supabaseKey) {
    error.value = '缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY'
    return
  }
  loading.value = true
  try {
    const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/rewards'
    const body = { ...payload.value, eventType: eventType.value, ts: Date.now(), p_event_id: `${eventType.value}-${Date.now()}` }
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify(body)
    })
    const j = await r.json()
    resp.value = j
    addToHistory('online', body, j)
    if (!r.ok) error.value = j?.error || `HTTP ${r.status}`
  } catch (e:any) {
    error.value = String(e)
  } finally {
    loading.value = false
  }
}

function parsePaste() {
  error.value = ''
  try {
    resp.value = JSON.parse(pasteJson.value)
    addToHistory('paste', null, resp.value)
  } catch (e:any) {
    error.value = 'JSON 解析失败'
  }
}

const groups = computed(() => {
  const entries = resp.value?.entries || []
  const seeing = entries.filter((e:any) => e.type === 'seeing')
  const peer = entries.filter((e:any) => e.type === 'peer')
  const dividend = entries.filter((e:any) => e.type === 'dividend' || e.type === 'dividend_pool')
  const mining = entries.filter((e:any) => e.type === 'mining_release')
  // 将 peer 按 parentSeeingTo 分组
  const peerGroups: Record<string, any[]> = {}
  for (const p of peer) {
    const k = p.parentSeeingTo || 'unknown'
    ;(peerGroups[k] ||= []).push(p)
  }
  return { seeing, peerGroups, dividend, mining }
})
</script>

<template>
  <div class="wrap">
    <h1>分红 / 算力释放 明细</h1>

    <div class="panel">
      <label>
        数据源：
        <select v-model="mode">
          <option value="online">在线调用 /rewards</option>
          <option value="paste">粘贴JSON响应</option>
        </select>
      </label>

      <template v-if="mode==='online'">
        <div class="row">
          <label>事件类型：</label>
          <select v-model="eventType">
            <option value="bonus_settle">bonus_settle（全系统日分红）</option>
            <option value="subscribe">subscribe（见点→平级）</option>
            <option value="repurchase">repurchase（见点→平级）</option>
            <option value="mining_daily">mining_daily（AI算力日结）</option>
          </select>
          <button @click="setTemplate('bonus')">模板-分红</button>
          <button @click="setTemplate('seeing')">模板-见点/平级</button>
          <button @click="setTemplate('mining')">模板-算力</button>
        </div>
        <textarea :value="JSON.stringify(payload, null, 2)" readonly class="json"></textarea>
        <div class="row">
          <button :disabled="loading" @click="callOnline">调用 /rewards</button>
          <span v-if="loading">请求中...</span>
          <span v-if="error" class="err">{{ error }}</span>
        </div>
      </template>

      <template v-else>
        <textarea v-model="pasteJson" placeholder="粘贴 /rewards 的 JSON 响应" class="json"></textarea>
        <div class="row">
          <button @click="parsePaste">解析</button>
          <span v-if="error" class="err">{{ error }}</span>
        </div>
      </template>
    </div>

    <!-- 历史记录与筛选/导出 -->
    <div class="panel">
      <div class="row">
        <label>历史筛选：</label>
        <select v-model="filterType">
          <option value="all">全部</option>
          <option value="bonus_settle">bonus_settle</option>
          <option value="subscribe">subscribe</option>
          <option value="repurchase">repurchase</option>
          <option value="mining_daily">mining_daily</option>
        </select>
        <input v-model="keyword" placeholder="关键字（搜索 entries/meta）" />
        <button @click="exportCSV" :disabled="!filteredHistory.length">导出CSV</button>
        <button @click="clearHistory" :disabled="!history.length">清空历史</button>
        <span>共 {{ filteredHistory.length }} / {{ history.length }} 条</span>
      </div>
      <div class="hist">
        <table>
          <thead>
            <tr><th>时间</th><th>事件</th><th>模式</th><th>entries</th><th>meta</th></tr>
          </thead>
          <tbody>
            <tr v-for="(h,i) in pagedHistory" :key="i">
              <td>{{ new Date(h.ts).toLocaleString() }}</td>
              <td>{{ h.eventType }}</td>
              <td>{{ h.mode }}</td>
              <td><pre>{{ (h.response?.entries || []).length }}</pre></td>
              <td><pre>{{ h.response?.meta }}</pre></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pager">
        <button @click="prevPage" :disabled="page<=1">上一页</button>
        <span>第 {{ page }} / {{ totalPages }} 页</span>
        <button @click="nextPage" :disabled="page>=totalPages">下一页</button>
        <label style="margin-left:8px;">每页
          <select v-model.number="pageSize" @change="goPage(1)">
            <option :value="5">5</option>
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
          </select>
          条
        </label>
      </div>
    </div>

    <div v-if="resp" class="result">
      <h3>meta</h3>
      <pre>{{ resp.meta }}</pre>

      <h3>seeing（见点）</h3>
      <ul>
        <li v-for="(s,i) in groups.seeing" :key="i">to {{ s.to }} +{{ s.amount }}U</li>
      </ul>

      <h3>peer（平级，按 parentSeeingTo 分组）</h3>
      <div v-for="(list,key) in groups.peerGroups" :key="key" class="box">
        <strong>由 {{ key }} 触发：</strong>
        <ul>
          <li v-for="(p,i) in list" :key="i">L{{ p.level }} → {{ p.to }} +{{ p.amount }}U</li>
        </ul>
      </div>

      <h3>dividend（分红）/ dividend_pool</h3>
      <ul>
        <li v-for="(d,i) in groups.dividend" :key="i">{{ d.type }} → {{ d.to ?? '-' }} +{{ d.amount }}U</li>
      </ul>

      <h3>mining_release（算力释放）</h3>
      <ul>
        <li v-for="(m,i) in groups.mining" :key="i">{{ m.to }} 今日释放 {{ m.amount }} (rate {{ (m.rate*100).toFixed(2) }}%)</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.wrap{padding:16px;max-width:980px;margin:0 auto;}
.panel{background:#f6f7fb;border:1px solid #e1e3ee;border-radius:8px;padding:12px;margin-bottom:16px;}
.row{display:flex;gap:8px;align-items:center;margin:8px 0;}
.json{width:100%;min-height:160px;font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;}
.err{color:#c00;margin-left:8px;}
.box{border:1px dashed #ccd;margin:6px 0;padding:6px;border-radius:6px;}
.hist table{width:100%;border-collapse:collapse;margin-top:8px;}
.hist th,.hist td{border:1px solid #e1e3ee;padding:6px;vertical-align:top;}
.hist pre{white-space:pre-wrap;word-break:break-all;margin:0;}
.pager{display:flex;gap:8px;align-items:center;margin-top:8px;}
.pager button:disabled{opacity:.5;cursor:not-allowed;}
</style>