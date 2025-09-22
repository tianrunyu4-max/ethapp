# 奖励与分红上线指引

本系统后端入口：Supabase Edge Function
POST {SUPABASE_URL}/functions/v1/rewards
所有响应均返回:
- ok: boolean
- entries: 记账明细数组
- meta: 元信息（用于对账/展示）

鉴权（示例）
- Header:
  - apikey: SUPABASE_ANON_KEY
  - Authorization: Bearer SUPABASE_ANON_KEY
  - content-type: application/json

公共字段
- eventType: 'subscribe' | 'repurchase' | 'bonus_settle' | 'mining_daily'
- actorId: 触发方ID
- p_event_id: 幂等用父事件ID（字符串）
- ts: 事件时间戳（毫秒）

--------------------------------
一、见点奖（2+1 链动）
--------------------------------
核心规则
- 前2个直推必定“紧缩上推”到最近已成网（直推≥3）的上级（锚点）
- 从第3个直推开始自己成网，后续直推的见点都落自己
- 见点金额：rewardConfig.seeing.amountPerPoint（默认 15U）

无DB演示入参（subscribe/repurchase）
{
  "eventType": "subscribe",
  "actorId": "USER_W",                // 付费者
  "uplines": ["U1","U2","U3",...],    // 自近到远直推链
  "hasNetworkIds": ["U3","U9"],       // 已成网（直推≥3）的ID集合
  "p_event_id": "sub-20250101-001",
  "ts": 1735689600000
}

响应片段
- entries 中若见点成立：
  { "type":"seeing", "to":"U3", "amount": 15 }

说明
- computeSeeingRecipient 基于“锚点”压缩寻址（不看层数，只找最近已成网）
- 不传 hasNetworkIds 时，为防误发，默认不发见点（仅用于演示环境）

--------------------------------
二、平级见点（串糖葫芦 5 层）
--------------------------------
核心规则
- 只按“见点获奖者”的直推链向上最多 5 层
- 每层固定 2U，缺层不补；不看网体、不补存、不兜底
- 每次见点事件最多产生 5 笔平级

自动触发（由后端在见点记账后立即计算）
响应片段
{ "type":"peer", "to":"U4", "amount":2, "level":1, "parentSeeingTo":"U3" }
{ "type":"peer", "to":"U5", "amount":2, "level":2, "parentSeeingTo":"U3" }
...

说明
- parentSeeingTo 标注由哪个见点获奖者触发，便于前端分组展示
- 配置：rewardConfig.peer.levelsUp=5，amountPerLevel=2

--------------------------------
三、全系统日分红（每日 00:00）
--------------------------------
规则（已按你要求改造）
- 当日池 = carryOver + newOrders × perPaymentToPool（默认 7U/单）
- 达标条件：直推≥3（调用方提供 eligibleUserIds）
- 平均分：eligible=0 或 池=0 → 全额滚存；否则 each = floor2(pool/eligible)

请求（定时任务 00:00 触发）
{
  "eventType": "bonus_settle",
  "actorId": "SYSTEM",
  "newOrders": 120,                        // 当日全系统新增单量
  "eligibleUserIds": ["U1","U2","U3","U4"],
  "carryOver": 0,
  "p_event_id": "bonus-2025-09-21-0000",
  "ts": 1758403200000
}

响应片段
- entries:
  { "type":"dividend", "to":"U1", "amount": X.xx }, ...
- meta:
  { "schedule":"daily-00:00", "poolAmount": n, "distributed": m, "remainingToNextDay": r }

部署建议
- 已提供 GitHub Actions: .github/workflows/bonus-cron.yml
  - 迪拜 00:00（UTC 20:00）触发
  - 需配置 Secrets：SUPABASE_URL、SUPABASE_ANON_KEY、BONUS_SOURCE_URL、BONUS_SOURCE_TOKEN

--------------------------------
四、AI 算力日结（挖矿）
--------------------------------
规则
- 日化 = 基础 1% + 直推每人 +0.5%，封顶 +20%（总上限 21%）
- 当日释放 = initialPower × dailyRate
- 自动重启：todayNewPower < initialPower × 0.8 → 销毁 20% 初始算力，累计释放清零
- 出局：累计释放 ≥ 初始算力 × 2 → 停止本周期
- 上限：100 算力/台，最多 20 台（工具函数已提供）

请求
{
  "eventType": "mining_daily",
  "actorId": "USER_X",
  "mining": {
    "initialPower": 1000,
    "releasedPower": 150,
    "activeMachines": 10,
    "todayNewPower": 100,
    "directReferrals": 10
  },
  "p_event_id": "mining-2025-09-21-USER_X",
  "ts": 1758403200000
}

响应片段
- entries:
  { "type":"mining_release", "to":"USER_X", "amount": 48, "rate": 0.06 }
- meta:
  { "needRestart": false, "exited": false, "dailyRate": 0.06, "todayRelease": 48, "nextState": { ... } }

--------------------------------
五、entries 类型总览
--------------------------------
- seeing: { type:'seeing', to, amount }
- peer: { type:'peer', to, amount, level, parentSeeingTo }
- dividend_pool: { type:'dividend_pool', amount }
- dividend: { type:'dividend', to, amount }
- mining_release: { type:'mining_release', to, amount, rate }
- repurchase_trigger: { type:'repurchase_trigger', amount }

--------------------------------
六、配置来源（关键）
--------------------------------
见 src/shared/utils/rewardConfig.ts
- seeing.amountPerPoint
- peer.levelsUp / amountPerLevel
- bonus.perPaymentToPool / settleTime
- mining.baseDailyRate / accel.directBoostPerReferral / accel.maxBoost / restart.thresholdOfAcceleratedPower / restart.burnRateOnRestart / exitMultiple / maxMachinesPerAccount / power.costPerMachine

--------------------------------
七、注意事项
--------------------------------
- 幂等：建议每次调用传 p_event_id，避免重复结算
- 金额精度：分红平均分使用两位小数向下取整，差额滚存
- 时区：定时任务已按迪拜 00:00（UTC-4）配置到 UTC 20:00
- 安全：正式环境请在 Edge Function 内增加鉴权校验（token 白名单等）