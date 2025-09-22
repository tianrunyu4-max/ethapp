<template>
  <div class="admin">
    <header class="hdr">
      <h1>管理后台</h1>
      <div class="hdr-actions">
        <button class="btn" @click="$router.push('/rewards-log')">分红/算力明细</button>
        <a v-if="isExternal" class="btn outline" :href="adminUrl" target="_blank" rel="noopener">外部后台</a>
        <button class="btn ghost" @click="$router.push('/my')">返回“我的”</button>
      </div>
    </header>

    <nav class="tabs">
      <button :class="['tab', {active: tab==='dashboard'}]" @click="tab='dashboard'">仪表盘</button>
      <button :class="['tab', {active: tab==='users'}]" @click="tab='users'">用户管理</button>
      <button :class="['tab', {active: tab==='chat'}]" @click="tab='chat'">群聊管理</button>
      <button :class="['tab', {active: tab==='rewards'}]" @click="tab='rewards'">奖金制度</button>
      <button :class="['tab', {active: tab==='mining'}]" @click="tab='mining'">AI算力</button>
      <button :class="['tab', {active: tab==='ops'}]" @click="tab='ops'">运维工具</button>
      <button :class="['tab', {active: tab==='settings'}]" @click="tab='settings'">系统设置</button>
    </nav>

    <section v-if="tab==='dashboard'" class="panel">
      <h2>仪表盘</h2>
      <div class="cards">
        <div class="card"><div class="kv"><div class="k">{{ totalUsers }}</div><div class="v">总用户数</div></div></div>
        <div class="card"><div class="kv"><div class="k">{{ vipUsers }}</div><div class="v">VIP用户</div></div></div>
        <div class="card"><div class="kv"><div class="k">￥{{ totalVolume.toFixed(2) }}</div><div class="v">交易总额</div></div></div>
        <div class="card"><div class="kv"><div class="k">￥{{ todayVolume.toFixed(2) }}</div><div class="v">今日交易额</div></div></div>
      </div>
      <div class="row">
        <button class="btn" :disabled="!hasApi" @click="refreshDashboard()">从后端刷新</button>
        <button class="btn outline" :disabled="!hasApi || !txs.length" @click="saveTxsToBackend()">保存到后端（交易）</button>
        <button class="btn danger" :disabled="!hasApi || !txs.length" @click="clearTxsBackend()">清空（后端交易）</button>
        <span v-if="!hasApi" class="warn">缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY</span>
      </div>
      <div class="grid2">
        <div>
          <h3>最近交易</h3>
          <table class="tbl">
            <thead><tr><th>交易ID</th><th>用户</th><th>类型</th><th>金额</th><th>状态</th><th>时间</th></tr></thead>
            <tbody>
              <tr v-for="t in recentTxs" :key="t.id">
                <td>{{ t.id }}</td>
                <td>{{ t.user }}</td>
                <td>{{ t.type }}</td>
                <td :style="{color: t.amount>=0 ? '#0a0' : '#c00'}">{{ t.amount>=0?('+ '+t.amount):('- '+Math.abs(t.amount)) }} USDT</td>
                <td>{{ t.status }}</td>
                <td>{{ fmtTime(t.time) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div>
          <h3>最近注册用户</h3>
          <table class="tbl">
            <thead><tr><th>ID</th><th>用户名</th><th>等级</th><th>注册时间</th></tr></thead>
            <tbody>
              <tr v-for="u in recentUsers" :key="u.id">
                <td>{{ u.id }}</td>
                <td>{{ u.name }}</td>
                <td>{{ u.level }}</td>
                <td>{{ fmtTime((u as any).createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section v-else-if="tab==='users'" class="panel">
      <h2>用户管理</h2>
      <div class="row">
        <button class="btn" :disabled="!hasApi" @click="loadUsersFromBackend()">从后端读取</button>
        <button class="btn outline" :disabled="!hasApi" @click="saveUsersToBackend()">保存到后端</button>
        <button class="btn danger" :disabled="!hasApi || !users.length" @click="clearUsersBackend()">清空（后端）</button>
        <span v-if="!hasApi" class="warn">缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY</span>
      </div>
      <div class="row">
        <input v-model="userForm.id" placeholder="用户ID" />
        <input v-model="userForm.name" placeholder="昵称" />
        <select v-model="userForm.level">
          <option value="normal">普通</option>
          <option value="member">会员</option>
          <option value="vip">VIP</option>
        </select>
        <button class="btn" @click="saveUser()">保存/更新</button>
        <button class="btn ghost" @click="resetUserForm()">清空表单</button>
      </div>
      <div class="row">
        <button class="btn outline" @click="exportUsers()">导出JSON</button>
        <label class="btn outline">
          导入JSON
          <input type="file" accept="application/json" @change="importUsers" hidden />
        </label>
        <button class="btn danger" @click="clearUsers()" :disabled="!users.length">清空</button>
        <span>共 {{ users.length }} 人</span>
      </div>
      <table class="tbl">
        <thead><tr><th>ID</th><th>昵称</th><th>等级</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td>{{ u.id }}</td>
            <td>{{ u.name }}</td>
            <td>{{ u.level }}</td>
            <td>
              <button class="link" @click="editUser(u)">编辑</button>
              <button class="link danger" @click="delUser(u.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p class="tip">说明：此处为演示层（localStorage）。上线请接入真实用户库（Supabase）。</p>
    </section>

    <section v-else-if="tab==='chat'" class="panel">
      <h2>群聊管理</h2>
      <div class="row">
        <button class="btn" :disabled="!hasApi" @click="loadRoomsFromBackend()">从后端读取</button>
        <button class="btn outline" :disabled="!hasApi" @click="saveRoomsToBackend()">保存到后端</button>
        <button class="btn danger" :disabled="!hasApi || !rooms.length" @click="clearRoomsBackend()">清空（后端）</button>
        <span v-if="!hasApi" class="warn">缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY</span>
      </div>
      <div class="row">
        <input v-model="chatForm.id" placeholder="群ID" />
        <input v-model="chatForm.name" placeholder="群名称" />
        <label><input type="checkbox" v-model="chatForm.muted" /> 全局禁言</label>
        <button class="btn" @click="saveRoom()">保存/更新</button>
      </div>
      <div class="row">
        <button class="btn outline" @click="exportRooms()">导出JSON</button>
        <label class="btn outline">
          导入JSON
          <input type="file" accept="application/json" @change="importRooms" hidden />
        </label>
        <button class="btn danger" @click="clearRooms()" :disabled="!rooms.length">清空</button>
        <span>共 {{ rooms.length }} 个群</span>
      </div>
      <table class="tbl">
        <thead><tr><th>群ID</th><th>名称</th><th>禁言</th><th>操作</th></tr></thead>
        <tbody>
          <tr v-for="r in rooms" :key="r.id">
            <td>{{ r.id }}</td>
            <td>{{ r.name }}</td>
            <td>{{ r.muted ? '是' : '否' }}</td>
            <td>
              <button class="link" @click="editRoom(r)">编辑</button>
              <button class="link danger" @click="delRoom(r.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p class="tip">说明：此处管理数据用于演示。接入服务端后，可把禁言/公告/成员管理映射到 Edge Functions/chat。</p>
    </section>

    <section v-else-if="tab==='rewards'" class="panel">
      <h2>奖金制度参数</h2>
      <div class="grid2">
        <div>
          <h3>见点/平级</h3>
          <div class="row">
            <label>见点金额(U)</label>
            <input v-model.number="rewardsCfg.seeingAmount" type="number" min="0" step="0.1" />
          </div>
          <div class="row">
            <label>平级层数</label>
            <input v-model.number="rewardsCfg.peerLevels" type="number" min="0" max="10" />
            <label>每层金额(U)</label>
            <input v-model.number="rewardsCfg.peerAmount" type="number" min="0" step="0.1" />
          </div>
          <div class="row">
            <label>分红入池/每单(U)</label>
            <input v-model.number="rewardsCfg.bonusPerPayment" type="number" min="0" step="0.1" />
          </div>
        </div>
        <div>
          <h3>导出上线配置</h3>
          <p class="tip">点击导出为 .env/.Secrets 对照表，便于运维把数值同步到服务器环境变量。</p>
          <button class="btn" @click="exportRewardEnv()">导出 .env 清单</button>
          <pre class="pre small">{{ rewardEnvPreview }}</pre>
          <div class="row">
            <button class="btn" :disabled="!hasApi" @click="loadBackendConfig()">从后端读取</button>
            <button class="btn outline" :disabled="!hasApi" @click="saveBackendConfig()">保存到后端</button>
            <span v-if="!hasApi" class="warn">缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY</span>
          </div>
        </div>
      </div>
      <div class="row">
        <button class="btn" @click="saveRewards()">保存本地</button>
        <button class="btn outline" @click="resetRewards()">恢复默认</button>
      </div>
      <p class="tip">说明：运行时真正生效的仍以服务端环境变量为准（我们已支持从 Deno.env 读取）。此处用于演示与生成运维清单。</p>
    </section>

    <section v-else-if="tab==='mining'" class="panel">
      <h2>AI 算力参数</h2>
      <div class="grid2">
        <div>
          <div class="row"><label>基础日释放率(0-1)</label><input v-model.number="miningCfg.baseRate" type="number" step="0.0001" min="0" max="1" /></div>
          <div class="row"><label>每个直推加成(0-1)</label><input v-model.number="miningCfg.perRefBoost" type="number" step="0.0001" min="0" max="1" /></div>
          <div class="row"><label>加成上限</label><input v-model.number="miningCfg.maxBoost" type="number" step="0.0001" min="0" max="1" /></div>
          <div class="row"><label>重启阈值（功率）</label><input v-model.number="miningCfg.restartThreshold" type="number" min="0" /></div>
          <div class="row"><label>销毁率(0-1)</label><input v-model.number="miningCfg.burnRate" type="number" step="0.0001" min="0" max="1" /></div>
          <div class="row"><label>退出倍数</label><input v-model.number="miningCfg.exitMultiple" type="number" step="0.1" min="0" /></div>
          <div class="row"><label>单台上限功率</label><input v-model.number="miningCfg.maxMachines" type="number" min="0" /></div>
          <div class="row"><label>单台成本(U)</label><input v-model.number="miningCfg.costPerMachine" type="number" min="0" step="0.1" /></div>
        </div>
        <div>
          <h3>导出上线配置</h3>
          <button class="btn" @click="exportMiningEnv()">导出 .env 清单</button>
          <pre class="pre small">{{ miningEnvPreview }}</pre>
          <div class="row">
            <button class="btn" :disabled="!hasApi" @click="loadBackendConfig()">从后端读取</button>
            <button class="btn outline" :disabled="!hasApi" @click="saveBackendConfig()">保存到后端</button>
            <span v-if="!hasApi" class="warn">缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY</span>
          </div>
        </div>
      </div>
      <div class="row">
        <button class="btn" @click="saveMining()">保存本地</button>
        <button class="btn outline" @click="resetMining()">恢复默认</button>
      </div>
      <p class="tip">说明：服务端已支持从环境变量覆盖运行参数。此处用于演示/运维清单生成。</p>
    </section>

    <section v-else-if="tab==='ops'" class="panel">
      <h2>运维工具</h2>
      <div class="row">
        <label>事件：</label>
        <select v-model="ops.eventType">
          <option value="bonus_settle">bonus_settle（日分红）</option>
          <option value="subscribe">subscribe（见点→平级）</option>
          <option value="repurchase">repurchase（复购→平级）</option>
          <option value="mining_daily">mining_daily（算力日结）</option>
        </select>
        <button class="btn sm" @click="setOpsTemplate('bonus')">模板-分红</button>
        <button class="btn sm" @click="setOpsTemplate('seeing')">模板-见点</button>
        <button class="btn sm" @click="setOpsTemplate('mining')">模板-算力</button>
        <span v-if="!hasApi" class="warn">缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY</span>
      </div>
      <textarea v-model="ops.bodyText" class="json" placeholder="编辑请求JSON"></textarea>
      <div class="row">
        <button class="btn" :disabled="opsLoading" @click="callRewards()">调用 /functions/v1/rewards</button>
        <span v-if="opsLoading">请求中...</span>
        <span v-if="opsErr" class="err">{{ opsErr }}</span>
      </div>
      <details v-if="opsResp" class="dtl">
        <summary>响应查看（entries/meta）</summary>
        <pre class="pre">{{ opsResp }}</pre>
      </details>
    </section>

    <section v-else-if="tab==='settings'" class="panel">
      <h2>系统设置</h2>
      <div class="row">
        <label>外部后台地址</label>
        <input v-model="adminUrlModel" placeholder="https://your-admin.example.com" />
        <button class="btn" @click="saveAdminUrl()">保存</button>
      </div>
      <div class="row">
        <label><input type="checkbox" v-model="demoMode" /> DEMO 演示模式（前端轻量校验）</label>
        <button class="btn outline" @click="applyDemoMode()">应用到当前会话</button>
      </div>
      <p class="tip">说明：保存外部后台后，顶部会显示直达按钮；DEMO 模式也可通过 VITE_DEMO_MODE=1 构建。</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

/* 外部后台链接 */
const adminUrl = import.meta.env.VITE_ADMIN_URL || localStorage.getItem('admin_url') || ''
const isExternal = !!adminUrl && /^https?:\/\//.test(adminUrl)
const adminUrlModel = ref(adminUrl)

/* 标签页 */
const tab = ref<'dashboard'|'users'|'chat'|'rewards'|'mining'|'ops'|'settings'>('dashboard')

/* 用户管理（演示） */
type U = { id: string; name: string; level: 'normal'|'member'|'vip' }
const USERS_KEY = 'admin_users_v1'
const users = ref<U[]>(loadJson(USERS_KEY, []))
const userForm = ref<U>({ id: '', name: '', level: 'normal' })
function saveUser(){
  if(!userForm.value.id) return
  const idx = users.value.findIndex(u => u.id===userForm.value.id)
  if (idx>=0) users.value[idx] = {...userForm.value}
  else users.value.unshift({...userForm.value})
  persist(USERS_KEY, users.value); resetUserForm()
}
function editUser(u: U){ userForm.value = {...u} }
function delUser(id: string){ users.value = users.value.filter(u => u.id!==id); persist(USERS_KEY, users.value) }
function resetUserForm(){ userForm.value = { id:'', name:'', level:'normal' } }
function clearUsers(){ users.value = []; persist(USERS_KEY, users.value) }
function exportUsers(){ downloadJson('users.json', users.value) }
function importUsers(e: any){
  const f = e.target.files?.[0]; if(!f) return
  f.text().then(t => { users.value = JSON.parse(t||'[]'); persist(USERS_KEY, users.value) })
}

/* 群聊管理（演示） */
type Room = { id: string; name: string; muted: boolean }
const ROOMS_KEY = 'admin_rooms_v1'
const rooms = ref<Room[]>(loadJson(ROOMS_KEY, []))
const chatForm = ref<Room>({ id:'', name:'', muted:false })
function saveRoom(){
  if(!chatForm.value.id) return
  const idx = rooms.value.findIndex(r => r.id===chatForm.value.id)
  if (idx>=0) rooms.value[idx] = {...chatForm.value}
  else rooms.value.unshift({...chatForm.value})
  persist(ROOMS_KEY, rooms.value); chatForm.value = { id:'', name:'', muted:false }
}
function editRoom(r: Room){ chatForm.value = {...r} }
function delRoom(id: string){ rooms.value = rooms.value.filter(r => r.id!==id); persist(ROOMS_KEY, rooms.value) }
function clearRooms(){ rooms.value = []; persist(ROOMS_KEY, rooms.value) }
function exportRooms(){ downloadJson('rooms.json', rooms.value) }
function importRooms(e: any){
  const f = e.target.files?.[0]; if(!f) return
  f.text().then(t => { rooms.value = JSON.parse(t||'[]'); persist(ROOMS_KEY, rooms.value) })
}

/* 交易（演示/仪表盘来源） */
type Tx = { id:string; user:string; type:string; amount:number; status:string; time:string }
const TXS_KEY = 'admin_txs_v1'
const txs = ref<Tx[]>(loadJson(TXS_KEY, []))
function addTx(t: Partial<Tx>){
  const tx: Tx = {
    id: t.id || `TX${Date.now()}`,
    user: t.user || 'user',
    type: t.type || '充值',
    amount: Number(t.amount || 0),
    status: t.status || '已完成',
    time: t.time || new Date().toISOString()
  }
  txs.value.unshift(tx); persist(TXS_KEY, txs.value)
}
function exportTxs(){ downloadJson('txs.json', txs.value) }
function importTxs(e:any){
  const f = e.target.files?.[0]; if(!f) return
  f.text().then(t => { txs.value = JSON.parse(t||'[]'); persist(TXS_KEY, txs.value) })
}
const totalVolume = computed(()=> txs.value.reduce((s,t)=> s + Math.abs(Number(t.amount||0)), 0))
const todayVolume = computed(()=>{
  const d = new Date(); const ymd = d.toISOString().slice(0,10)
  return txs.value.filter(t => String(t.time||'').slice(0,10)===ymd).reduce((s,t)=> s + Math.abs(Number(t.amount||0)), 0)
})
const recentTxs = computed(()=> txs.value.slice().sort((a,b)=> +new Date(b.time)-+new Date(a.time)).slice(0,6))
const totalUsers = computed(()=> users.value.length)
const vipUsers = computed(()=> users.value.filter(u=>u.level==='vip').length)
const recentUsers = computed(()=>{
  return users.value.slice().sort((a:any,b:any)=> +new Date(b?.createdAt||0) - +new Date(a?.createdAt||0)).slice(0,5)
})
function fmtTime(t:any){ try{ return new Date(t).toLocaleString() }catch{ return t||'' } }
async function refreshDashboard(){
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  await Promise.all([loadUsersFromBackend(), loadTxsFromBackend()])
}

/* 奖金制度参数（演示->导出env） */
type RewardsCfg = { seeingAmount:number; peerLevels:number; peerAmount:number; bonusPerPayment:number }
const REWARDS_KEY = 'admin_rewards_cfg_v1'
const rewardsCfg = ref<RewardsCfg>(loadJson(REWARDS_KEY, { seeingAmount: 1.5, peerLevels: 5, peerAmount: 2, bonusPerPayment: 1 }))
function saveRewards(){ persist(REWARDS_KEY, rewardsCfg.value) }
function resetRewards(){ rewardsCfg.value = { seeingAmount: 1.5, peerLevels: 5, peerAmount: 2, bonusPerPayment: 1 }; saveRewards() }
const rewardEnvPreview = computed(() => [
  `SEEING_AMOUNT=${rewardsCfg.value.seeingAmount}`,
  `PEER_LEVELS=${rewardsCfg.value.peerLevels}`,
  `PEER_AMOUNT=${rewardsCfg.value.peerAmount}`,
  `BONUS_PER_PAYMENT=${rewardsCfg.value.bonusPerPayment}`
].join('\n'))
function exportRewardEnv(){ downloadText('reward.env.txt', rewardEnvPreview.value) }

/* AI算力参数（演示->导出env） */
type MiningCfg = { baseRate:number; perRefBoost:number; maxBoost:number; restartThreshold:number; burnRate:number; exitMultiple:number; maxMachines:number; costPerMachine:number }
const MINING_KEY = 'admin_mining_cfg_v1'
const miningCfg = ref<MiningCfg>(loadJson(MINING_KEY, { baseRate:0.003, perRefBoost:0.0005, maxBoost:0.01, restartThreshold:1000, burnRate:0.02, exitMultiple:3, maxMachines:10, costPerMachine:100 }))
function saveMining(){ persist(MINING_KEY, miningCfg.value) }
function resetMining(){ miningCfg.value = { baseRate:0.003, perRefBoost:0.0005, maxBoost:0.01, restartThreshold:1000, burnRate:0.02, exitMultiple:3, maxMachines:10, costPerMachine:100 }; saveMining() }
const miningEnvPreview = computed(() => [
  `MIN_BASE_RATE=${miningCfg.value.baseRate}`,
  `MIN_PER_REF_BOOST=${miningCfg.value.perRefBoost}`,
  `MIN_MAX_BOOST=${miningCfg.value.maxBoost}`,
  `MIN_RESTART_THRESH=${miningCfg.value.restartThreshold}`,
  `MIN_BURN_RATE=${miningCfg.value.burnRate}`,
  `MIN_EXIT_MULTIPLE=${miningCfg.value.exitMultiple}`,
  `MIN_MAX_MACHINES=${miningCfg.value.maxMachines}`,
  `MIN_COST_PER_MACHINE=${miningCfg.value.costPerMachine}`
].join('\n'))
function exportMiningEnv(){ downloadText('mining.env.txt', miningEnvPreview.value) }

/* 运维工具：在线调用 Edge Function */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
const hasApi = !!supabaseUrl && !!supabaseKey

/* 后端：用户/群聊/交易 存取 */
async function loadUsersFromBackend() {
  // 兼容：若用户缺少 createdAt，在保存或编辑时会补齐
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/users-admin'
  const r = await fetch(url, { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } })
  const j = await r.json().catch(()=>({list:[]}))
  if (!r.ok) return alert(j?.error || ('HTTP ' + r.status))
  users.value = Array.isArray(j.list) ? j.list : []
  persist(USERS_KEY, users.value)
  alert('已从后端读取用户')
}
async function saveUsersToBackend() {
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const token = prompt('请输入 ADMIN_TOKEN 以保存到后端：', ''); if (!token) return
  const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/users-admin'
  const r = await fetch(url, {
    method: 'POST',
    headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'content-type': 'application/json', 'x-admin-token': token },
    body: JSON.stringify({ list: users.value })
  })
  const j = await r.json().catch(()=>({}))
  if (!r.ok || !j?.ok) return alert(j?.error || '保存失败')
  alert('用户已保存到后端')
}
async function clearUsersBackend() {
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const token = prompt('确认清空后端用户，请输入 ADMIN_TOKEN：', ''); if (!token) return
  const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/users-admin'
  const r = await fetch(url, { method: 'DELETE', headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'x-admin-token': token } })
  const j = await r.json().catch(()=>({}))
  if (!r.ok || !j?.ok) return alert(j?.error || '清空失败')
  alert('后端用户已清空')
}

async function loadRoomsFromBackend() {
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/chat-admin'
  const r = await fetch(url, { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } })
  const j = await r.json().catch(()=>({list:[]}))
  if (!r.ok) return alert(j?.error || ('HTTP ' + r.status))
  rooms.value = Array.isArray(j.list) ? j.list : []
  persist(ROOMS_KEY, rooms.value)
  alert('已从后端读取群列表')
}
async function saveRoomsToBackend() {
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const token = prompt('请输入 ADMIN_TOKEN 以保存到后端：', ''); if (!token) return
  const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/chat-admin'
  const r = await fetch(url, {
    method: 'POST',
    headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'content-type': 'application/json', 'x-admin-token': token },
    body: JSON.stringify({ list: rooms.value })
  })
  const j = await r.json().catch(()=>({}))
  if (!r.ok || !j?.ok) return alert(j?.error || '保存失败')
  alert('群列表已保存到后端')
}
async function clearRoomsBackend() {
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const token = prompt('确认清空后端群列表，请输入 ADMIN_TOKEN：', ''); if (!token) return
  const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/chat-admin'
  const r = await fetch(url, { method: 'DELETE', headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'x-admin-token': token } })
  const j = await r.json().catch(()=>({}))
  if (!r.ok || !j?.ok) return alert(j?.error || '清空失败')
  alert('后端群列表已清空')
}

/* 交易：后端存取 */
async function loadTxsFromBackend(){
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/tx-admin'
  const r = await fetch(url, { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } })
  const j = await r.json().catch(()=>({list:[]}))
  if (!r.ok) return alert(j?.error || ('HTTP ' + r.status))
  txs.value = Array.isArray(j.list) ? j.list : []
  persist(TXS_KEY, txs.value)
  alert('已从后端读取交易')
}
async function saveTxsToBackend(){
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const token = prompt('请输入 ADMIN_TOKEN 以保存到后端：', ''); if (!token) return
  const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/tx-admin'
  const r = await fetch(url, {
    method: 'POST',
    headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'content-type': 'application/json', 'x-admin-token': token },
    body: JSON.stringify({ list: txs.value })
  })
  const j = await r.json().catch(()=>({}))
  if (!r.ok || !j?.ok) return alert(j?.error || '保存失败')
  alert('交易已保存到后端')
}
async function clearTxsBackend(){
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const token = prompt('确认清空后端交易，请输入 ADMIN_TOKEN：', ''); if (!token) return
  const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/tx-admin'
  const r = await fetch(url, { method: 'DELETE', headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'x-admin-token': token } })
  const j = await r.json().catch(()=>({}))
  if (!r.ok || !j?.ok) return alert(j?.error || '清空失败')
  alert('后端交易已清空')
}

/* 后端参数中心对接（admin-config） */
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
function toFlat(): FlatCfg {
  return {
    SEEING_AMOUNT: rewardsCfg.value.seeingAmount,
    PEER_LEVELS: rewardsCfg.value.peerLevels,
    PEER_AMOUNT: rewardsCfg.value.peerAmount,
    BONUS_PER_PAYMENT: rewardsCfg.value.bonusPerPayment,
    MIN_BASE_RATE: miningCfg.value.baseRate,
    MIN_PER_REF_BOOST: miningCfg.value.perRefBoost,
    MIN_MAX_BOOST: miningCfg.value.maxBoost,
    MIN_RESTART_THRESH: miningCfg.value.restartThreshold,
    MIN_BURN_RATE: miningCfg.value.burnRate,
    MIN_EXIT_MULTIPLE: miningCfg.value.exitMultiple,
    MIN_MAX_MACHINES: miningCfg.value.maxMachines,
    MIN_COST_PER_MACHINE: miningCfg.value.costPerMachine
  }
}
function applyFlat(c: Partial<FlatCfg>) {
  if (c.SEEING_AMOUNT != null) rewardsCfg.value.seeingAmount = Number(c.SEEING_AMOUNT)
  if (c.PEER_LEVELS != null) rewardsCfg.value.peerLevels = Number(c.PEER_LEVELS)
  if (c.PEER_AMOUNT != null) rewardsCfg.value.peerAmount = Number(c.PEER_AMOUNT)
  if (c.BONUS_PER_PAYMENT != null) rewardsCfg.value.bonusPerPayment = Number(c.BONUS_PER_PAYMENT)
  if (c.MIN_BASE_RATE != null) miningCfg.value.baseRate = Number(c.MIN_BASE_RATE)
  if (c.MIN_PER_REF_BOOST != null) miningCfg.value.perRefBoost = Number(c.MIN_PER_REF_BOOST)
  if (c.MIN_MAX_BOOST != null) miningCfg.value.maxBoost = Number(c.MIN_MAX_BOOST)
  if (c.MIN_RESTART_THRESH != null) miningCfg.value.restartThreshold = Number(c.MIN_RESTART_THRESH)
  if (c.MIN_BURN_RATE != null) miningCfg.value.burnRate = Number(c.MIN_BURN_RATE)
  if (c.MIN_EXIT_MULTIPLE != null) miningCfg.value.exitMultiple = Number(c.MIN_EXIT_MULTIPLE)
  if (c.MIN_MAX_MACHINES != null) miningCfg.value.maxMachines = Number(c.MIN_MAX_MACHINES)
  if (c.MIN_COST_PER_MACHINE != null) miningCfg.value.costPerMachine = Number(c.MIN_COST_PER_MACHINE)
  // 同步到本地存储，便于刷新后保留
  persist(REWARDS_KEY, rewardsCfg.value)
  persist(MINING_KEY, miningCfg.value)
}
async function loadBackendConfig() {
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  try {
    const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/admin-config'
    const r = await fetch(url, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` }
    })
    const j = await r.json()
    if (!r.ok) return alert(j?.error || ('HTTP ' + r.status))
    applyFlat(j?.config || {})
    alert('已从' + (j?.source || 'env') + '加载配置')
  } catch (e:any) {
    alert('读取失败：' + String(e))
  }
}
async function saveBackendConfig() {
  if (!hasApi) return alert('缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY')
  const token = prompt('请输入 ADMIN_TOKEN 以保存到后端：', '')
  if (!token) return
  try {
    const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/admin-config'
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'content-type': 'application/json',
        'x-admin-token': token
      },
      body: JSON.stringify(toFlat())
    })
    const j = await r.json()
    if (!r.ok || !j?.ok) return alert(j?.error || '保存失败')
    alert('已保存到后端（storage），后端结算将立即按新参数生效')
  } catch (e:any) {
    alert('保存失败：' + String(e))
  }
}
const ops = ref<{eventType:'bonus_settle'|'subscribe'|'repurchase'|'mining_daily'; bodyText:string}>({
  eventType: 'bonus_settle',
  bodyText: JSON.stringify({ eventType: 'bonus_settle', actorId:'SYSTEM', newOrders: 120, eligibleUserIds:['U1','U2'], carryOver: 0 }, null, 2)
})
const opsLoading = ref(false)
const opsErr = ref('')
const opsResp = ref<any>(null)
function setOpsTemplate(t:'bonus'|'seeing'|'mining'){
  if(t==='bonus'){
    ops.value.eventType='bonus_settle'
    ops.value.bodyText = JSON.stringify({ eventType:'bonus_settle', actorId:'SYSTEM', newOrders:120, eligibleUserIds:['U1','U2'], carryOver:0 }, null, 2)
  }else if(t==='seeing'){
    ops.value.eventType='subscribe'
    ops.value.bodyText = JSON.stringify({ eventType:'subscribe', actorId:'USER_W', uplines:['U1','U2','U3','U4','U5'], hasNetworkIds:['U3'] }, null, 2)
  }else{
    ops.value.eventType='mining_daily'
    ops.value.bodyText = JSON.stringify({ eventType:'mining_daily', actorId:'USER_X', mining:{ initialPower:1000, releasedPower:150, activeMachines:10, todayNewPower:100, directReferrals:10 } }, null, 2)
  }
}
async function callRewards(){
  opsErr.value=''; opsResp.value=null
  if(!hasApi){ opsErr.value='缺少 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY'; return }
  let base:any
  try{ base = JSON.parse(ops.value.bodyText||'{}') }catch{ opsErr.value='JSON 解析失败'; return }
  const body = { ...base, eventType: ops.value.eventType, ts: Date.now(), p_event_id: `${ops.value.eventType}-${Date.now()}` }
  opsLoading.value = true
  try{
    const url = supabaseUrl.replace(/\/$/, '') + '/functions/v1/rewards'
    const r = await fetch(url, { method:'POST', headers:{ apikey:supabaseKey, Authorization:`Bearer ${supabaseKey}`, 'content-type':'application/json' }, body: JSON.stringify(body) })
    const j = await r.json().catch(()=>({}))
    opsResp.value = j
    if(!r.ok) opsErr.value = j?.error || `HTTP ${r.status}`
  }catch(e:any){ opsErr.value = String(e) } finally { opsLoading.value=false }
}

/* 系统设置 */
const demoMode = ref(!!(import.meta as any).env?.VITE_DEMO_MODE)
function saveAdminUrl(){ localStorage.setItem('admin_url', adminUrlModel.value||''); alert('已保存')}
function applyDemoMode(){ alert('DEMO模式在构建/运行时由 VITE_DEMO_MODE 控制。PR 预览我们已自动开启。') }

/* 工具函数 */
function loadJson<T>(k:string, d:T):T{ try{ return JSON.parse(localStorage.getItem(k)||'')||d }catch{ return d } }
function persist(k:string, v:any){ localStorage.setItem(k, JSON.stringify(v)) }
function downloadJson(filename:string, data:any){ downloadText(filename, JSON.stringify(data, null, 2)) }
function downloadText(filename:string, text:string){
  const blob = new Blob([text], {type:'text/plain;charset=utf-8;'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href=url; a.download=filename; a.click(); URL.revokeObjectURL(url)
}
</script>

<style scoped>
.cards{ display:grid; grid-template-columns: repeat(2, 1fr); gap:12px; margin-bottom:10px; }
.card{ background:#fff; border:1px solid rgba(0,0,0,0.08); border-radius:12px; padding:12px; box-shadow:0 6px 16px rgba(0,0,0,0.04); }
.kv .k{ font-size:22px; font-weight:800; }
.kv .v{ color:#666; font-size:12px; }
@media (min-width: 980px){ .cards{ grid-template-columns: repeat(4, 1fr); } }
.admin{ min-height:100vh; background:linear-gradient(180deg,#FFF9E8 0%,#FFF3CF 100%); padding:16px 16px 80px; font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Arial,"PingFang SC","Microsoft YaHei",sans-serif; }
.hdr{ display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; }
.hdr h1{ font-size:20px; margin:0; }
.hdr-actions{ display:flex; gap:8px; }
.tabs{ display:flex; gap:8px; flex-wrap:wrap; margin:8px 0 12px; }
.tab{ padding:8px 12px; border-radius:8px; border:1px solid #e5e5e5; background:#fff; cursor:pointer; }
.tab.active{ background:#FFC940; border-color:#e0b02a; font-weight:700; }
.panel{ background:#fff; border:1px solid rgba(0,0,0,0.08); border-radius:12px; padding:12px; box-shadow:0 8px 20px rgba(0,0,0,0.06); }
.row{ display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin:8px 0; }
.tbl{ width:100%; border-collapse:collapse; margin-top:8px; }
.tbl th,.tbl td{ border:1px solid #eee; padding:6px; }
.btn{ background:#FFC940; color:#1f1f1f; border:1px solid rgba(0,0,0,0.12); border-radius:8px; padding:8px 12px; font-weight:600; cursor:pointer; text-decoration:none; display:inline-inline; }
.btn.outline{ background:#fff; }
.btn.ghost{ background:#f5f5f5; }
.btn.danger,.link.danger{ background:#ffd0d0; color:#b00000; border-color:#ffbcbc; }
.btn.sm{ padding:6px 10px; font-size:12px; }
.link{ background:none; border:none; color:#0b73d3; cursor:pointer; padding:0 6px; }
.tip{ color:#777; font-size:12px; margin-top:6px; }
.pre{ white-space:pre-wrap; word-break:break-all; background:#f7f7fb; border:1px solid #e1e3ee; border-radius:6px; padding:8px; }
.pre.small{ font-size:12px; }
.warn{ color:#a06b00; }
.err{ color:#c00; }
.grid2{ display:grid; grid-template-columns: 1fr; gap:12px; }
@media (min-width: 980px){ .grid2{ grid-template-columns: 1fr 1fr; } }
</style>