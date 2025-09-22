// 仅用于 DEMO 与测试的内存分润记录器
// 注意：不持久化，无后端依赖
export interface RewardRecord {
  userId: string
  payouts: { userId: string; level: number; amount: number }[]
  total: number
  createdAt: number
}

let _records: RewardRecord[] = []

export function resetRewards() {
  _records = []
}

export function recordRewards(rec: RewardRecord) {
  _records.push(rec)
}

export function getAllRewards(): RewardRecord[] {
  return _records.slice()
}