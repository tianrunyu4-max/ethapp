# 部署与联调速查表

本项目已具备：前端 /admin 管理台、5 个 Edge Functions、CI 预览与自动部署冒烟。按此清单即可完成上线与验证。

## 1. 环境变量

- 前端（构建时）
  - VITE_SUPABASE_URL
  - VITE_SUPABASE_ANON_KEY
  - 可选：VITE_DEMO_MODE=1（仅 PR 预览）
- Edge Functions（运行时）
  - SUPABASE_URL
  - SUPABASE_SERVICE_ROLE_KEY
  - ADMIN_TOKEN（自定义强口令；admin 写接口所需）
  - 可选：ADMIN_USE_DB=1（启用数据库表模式；否则自动回退 Storage JSON）

## 2. 后端准备

- 可选（数据库模式）：在 Supabase SQL Editor 运行
  - docs/sql/admin-schema.sql
- 部署 Edge Functions（可通过 CI 自动化或本地 CLI）
  - rewards
  - admin-config
  - users-admin
  - chat-admin
  - tx-admin

## 3. CI 自动部署与冒烟

- 工作流：.github/workflows/deploy-smoke.yml
- 触发：push 到 main 或 Actions - Run workflow
- 必需 Secrets（在仓库 Settings → Secrets → Actions 配置）
  - SUPABASE_ACCESS_TOKEN
  - SUPABASE_PROJECT_REF
  - SUPABASE_URL
  - SUPABASE_ANON_KEY
  - 可选（启用写入冒烟）：SUPABASE_SERVICE_ROLE_KEY、ADMIN_TOKEN
- 流程：部署上述 Functions → GET/POST admin-config → POST rewards: subscribe（验证参数热生效）

## 4. 手动冒烟（curl 示例）

PowerShell（Windows）示例，先设置环境：
- $env:SUPABASE_URL、$env:VITE_SUPABASE_ANON_KEY、$env:SUPABASE_SERVICE_ROLE_KEY、$env:ADMIN_TOKEN

读取参数中心：
curl -H "apikey: $env:VITE_SUPABASE_ANON_KEY" -H "Authorization: Bearer $env:VITE_SUPABASE_ANON_KEY" "$env:SUPABASE_URL/functions/v1/admin-config"

保存参数中心（需 ADMIN_TOKEN）：
curl -Method POST -H "apikey: $env:SUPABASE_SERVICE_ROLE_KEY" -H "Authorization: Bearer $env:SUPABASE_SERVICE_ROLE_KEY" -H "x-admin-token: $env:ADMIN_TOKEN" -H "content-type: application/json" -Body '{"SEEING_AMOUNT":1.5,"PEER_LEVELS":5,"PEER_AMOUNT":2}' "$env:SUPABASE_URL/functions/v1/admin-config"

订阅事件（验证 seeing/peer 按新参数）：
curl -Method POST -H "apikey: $env:VITE_SUPABASE_ANON_KEY" -H "Authorization: Bearer $env:VITE_SUPABASE_ANON_KEY" -H "content-type: application/json" -Body '{"eventType":"subscribe","actorId":"U_NEW","uplines":["U1","U2","U3","U4","U5"],"hasNetworkIds":["U3"]}' "$env:SUPABASE_URL/functions/v1/rewards"

## 5. 管理台联调

- 本地预览：/admin（建议仅保留一个实例，如 http://localhost:4180/admin）
- 页签与能力：
  - 仪表盘：从后端刷新（交易/用户），可保存/清空交易后端
  - 用户管理 / 群聊管理：读取/保存/清空（后端）
  - 奖金制度 / AI 算力：从后端读取/保存到后端（参数中心），/rewards 实时生效
  - 运维工具：一键调用 /rewards（subscribe/bonus_settle/mining_daily）

## 6. 测试

- 本地单测：npm run test:ci（当前 21 文件 63/63 通过）
- 推荐最小集成测试（Actions 或本地）：
  1) POST admin-config 保存参数 → 2) 立即 POST rewards: subscribe 验证金额变化
  3) users-admin / tx-admin 写入若干数据 → /admin 仪表盘“从后端刷新”核对统计/列表
  4) rewards: bonus_settle / mining_daily 校验 entries/meta 字段

## 7. 常见问题

- 401/403：检查 apikey 与 Authorization 是否一致（Anon/Service Role 匹配）
- 400/500：检查 JSON 结构与必填字段；Edge Functions 日志在 Supabase Studio - Functions 可查看
- 参数未生效：确认已成功 POST admin-config；rewards 函数已实现每次请求动态读取（优先 Storage/DB→ENV）
- DB 模式分页无数据：确认 ADMIN_USE_DB=1 且已执行 SQL 建表；否则自动回退 Storage

## 8. 维护建议

- 参数中心版本化：建议在 admin-config 保存时加“version”和“updatedBy”
- CI 安全：最小权限、超时控制、缺少 Secrets 自动跳过部署与冒烟
- 文档：团队共享本文件与 docs/api 下的 Postman/Thunder 集合，保证联调一致性