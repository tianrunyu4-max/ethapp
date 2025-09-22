export const rewardConfig = {
  currency: 'U',
  labels: { currencySymbol: 'U' },
  agent: { subscribePrice: 30 },
  network: { hasNetworkWhenDirectPaidCountGte: 3 },
  seeing: { enabled: true, amountPerPoint: 15 },
  peer: { enabled: true, levelsUp: 5, amountPerLevel: 1.5, findNearestWithNetwork: false },
  bonus: {
    enabled: true,
    perPaymentToPool: 7,
    settleTime: '00:00:00',
    dividendDays: [1, 3, 5, 7],
    splitBy: 'teamDailyNewPerf',
    qualify: 'all_agents'
  },
  repurchase: { enabled: true, triggerByTotalEarnings: 2000, amount: 200, allocateMode: 'seeing_and_peer' },
  mining: {
    enabled: true,
    baseDailyRate: 0.01,
    accel: {
      enabled: true,
      directBoostPerReferral: 0.005,
      maxBoost: 0.20,
      giftPerSubscribe: { amount: 50, aiPower: 100, extraDailyRate: 0.01 }
    },
    maxMachinesPerAccount: 20,
    exitMultiple: 2
  }
} as const

export type RewardConfig = typeof rewardConfig