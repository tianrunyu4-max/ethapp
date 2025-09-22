/**
 * 奖金制度参数配置（人民币）
 * 统一供前后端读取（前端演示、后端结算）
 */
export const rewardConfig = {
  currency: 'U',
  labels: {
    currencySymbol: 'U'
  },

  agent: {
    subscribePrice: 30 // 代理订阅价格：30U
  },

  // 网体与资格
  network: {
    // “第3个直推付费后才拥有网体” → 才拥有自己的第一层网体（财富位）
    hasNetworkWhenDirectPaidCountGte: 3
  },

  // 见点奖（活跃点位压缩到第一层时，立即结算）
  seeing: {
    enabled: true,
    amountPerPoint: 15 // 每个活跃点位产生 15 U 见点奖
  },

  // 平级见点奖（不找网体，按直推链向上精确 5 层，每层固定 10 元）
  peer: {
    enabled: true,
    levelsUp: 5,
    amountPerLevel: 1.5,
    // 明确要求：平级“不找网体”，即不上探最近有网体者
    findNearestWithNetwork: false
  },

  // 分红奖
  bonus: {
    enabled: true,
    // 每一笔付费抽 7 U 入当日分红池；每日累计到凌晨 00:00 统一分配
    perPaymentToPool: 7,
    settleTime: '00:00:00', // 每日凌晨
    // 分红日：周一/三/五/日（1,3,5,7）
    dividendDays: [1, 3, 5, 7],
    // 分配口径：按“团队新增业绩”占比分配
    splitBy: 'teamDailyNewPerf', // 'equal' | 'personalDailyNewPerf' | 'teamDailyNewPerf'
    // 参与资格：统一代理（即所有已付费代理），若需限制可改为 'vip_only'
    qualify: 'all_agents' // 'all_agents' | 'vip_only' | 'has_network'
  },

  // 复购（累计收益达到阈值即触发，视作新订阅，再按见点+平级发一轮）
  repurchase: {
    enabled: true,
    triggerByTotalEarnings: 2000, // 达到 2000 元
    amount: 200,
    allocateMode: 'seeing_and_peer'
  },

  // AI 矿机（基础 1%，直推每个+1%，最高 20%，个人生效；一个号最多 20 台矿机；2倍出局）
  mining: {
    enabled: true,
    baseDailyRate: 0.01, // 1%
    accel: {
      enabled: true,
      // 直推(1级) 每个 +0.5% 加速，封顶 20%（个人生效）
      directBoostPerReferral: 0.005,
      maxBoost: 0.20,
      // 订阅赠送示例（保留，是否实际发券由后端决定）
      giftPerSubscribe: {
        amount: 50,
        aiPower: 100,
        extraDailyRate: 0.01
      }
    },
    // 成本：100 算力 = 1 台矿机
    power: {
      costPerMachine: 100
    },
    // 重启机制：每日新增算力 < 总加速算力的 80% 自动重启；重启销毁初始算力的 20%
    restart: {
      auto: true,
      thresholdOfAcceleratedPower: 0.8,
      burnRateOnRestart: 0.2
    },
    maxMachinesPerAccount: 20,
    exitMultiple: 2 // 2 倍出局
  }
} as const

export type RewardConfig = typeof rewardConfig