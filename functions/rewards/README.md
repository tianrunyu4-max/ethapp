# Rewards Edge Function

标准入口：index.ts（Deno.serve）。目录名即函数名：`rewards`。

## 本地运行

1. 启动本地函数（需安装 Supabase CLI）
   supabase functions serve rewards

2. 测试调用（示例）
   curl -i -X POST http://localhost:54321/functions/v1/rewards ^
     -H "Content-Type: application/json" ^
     -d "{\"eventType\":\"subscribe\",\"actorId\":\"buyer_001\",\"uplines\":[\"u1\",\"u2\",\"u3\",\"u4\",\"u5\"],\"p_event_id\":\"evt_123\"}"

返回：
- entries:
  - { "type":"dividend_pool","amount":50 }
  - { "type":"peer","to":"u1","amount":10,"level":1 } ... 最多5层
- meta:
  - currency: CNY
  - p_event_id: 回显
  - ts: 服务器时间戳
  - uplines: 传入链路长度

## 部署

supabase functions deploy rewards

## 前端示例（supabase-js）

const { data, error } = await supabase.functions.invoke('rewards', {
  body: {
    eventType: 'subscribe', // 或 'repurchase' | 'bonus_settle' | 'mining_daily'
    actorId: 'buyer_001',
    uplines: ['u1','u2','u3','u4','u5'], // 近→远
    p_event_id: 'evt_123',
    ts: Date.now()
  }
})

## 规则来源

- functions/_shared/rewardConfig.ts
  - 订阅价：200元
  - 分红池：每笔入 50 元
  - 平级见点：5层，每层 10 元（不找网体）
  - 见点奖：预留，占位，紧缩归属上线后接入
  - 分红日：周 1/3/5/7，按团队当日新增业绩
  - 矿机：基础 1%/天，直推加速 +0.5%/人，上限 +20%

## 注意

- 已含 CORS 预检；POST JSON 即可
- 幂等占位：p_event_id 原样回显；后续接 DB 时用于去重