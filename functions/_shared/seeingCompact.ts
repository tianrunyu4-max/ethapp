/**
 * 2+1 链动见点奖（走1留2、走2留4、以此类推）的紧缩归属实现
 *
 * 核心要点（与你给出的“补存=必定上推到最近关联网体锚点”一致）：
 * - hasWeb(u)：当直推已付费人数 directPaidCount >= 3 时，u 成网（拥有网体）
 * - anchor(u)：u 所属网体的锚点
 *    · 若 u.hasWeb=true，则 anchor(u)=u
 *    · 若 u.hasWeb=false，则 anchor(u)=沿邀请链向上最近的 hasWeb=true 的用户；若都没有，则为平台 PLATFORM
 * - 见点奖结算：当新用户付费（由 inviter 邀请）时：
 *    1) 先更新 inviter.directPaidCount；若从 2→3，则 inviter 立刻成网（hasWeb=true，anchor=自己）
 *    2) recipient = anchor(inviter)
 *    3) 发放见点奖给 recipient（金额外部配置，这里仅返回接收者）
 *
 * 这样即可表达：
 * - “前2个直推”必定紧缩上推到最近 anchor（上层网体），自己不拿；
 * - “第3个直推起”自己成为最近 anchor，后续自己的任意直推都落在自己，形成横向无限；
 * - 任一未成网节点的新增付费位都会继续向上补存到最近锚点，保证扁平化与不断裂。
 */

/** 最小用户模型（由调用方提供 getUser/saveUser 的持久化实现） */
export type UserLite = {
  id: string
  inviterId?: string | null
  directPaidCount: number // 已付费直推数
  hasWeb: boolean        // 是否成网（>=3）
  anchorId?: string | null // 可选缓存：成网后=自己；未成网时可为空，由 findAnchor 动态计算
}

/** 沿邀请链向上查找最近已成网的锚点；若无则返回平台 ID */
export function findAnchor(
  userId: string | null | undefined,
  getUser: (id: string) => UserLite | null,
  platformId: string = 'PLATFORM'
): string {
  if (!userId) return platformId
  let cur = getUser(String(userId))
  // 若自己已成网，锚点就是自己
  if (cur?.hasWeb) return cur.id
  // 否则向上找最近 hasWeb=true 的上级
  while (cur?.inviterId) {
    const up = getUser(String(cur.inviterId))
    if (!up) break
    if (up.hasWeb) return up.id
    cur = up
  }
  return platformId
}

/**
 * 结算一次“见点奖”事件（新用户付费）
 * - 根据 2+1 规则更新 inviter 的计数/成网状态
 * - 返回见点奖接收者（锚点）
 * - 由调用方据此发放金额（例如 10U/15U）
 */
export function settleSeeing(
  newUserId: string,
  inviterId: string | null | undefined,
  opts: {
    getUser: (id: string) => UserLite | null
    saveUser: (u: UserLite) => void
    platformId?: string
  }
): string {
  const { getUser, saveUser, platformId = 'PLATFORM' } = opts
  if (!inviterId) {
    // 无邀请人：归平台
    return platformId
  }

  // 1) 更新 inviter 的直推计数，可能成网
  const inviter = getUser(String(inviterId))
  if (!inviter) {
    // 邀请人不存在（脏数据兜底）：归平台
    return platformId
  }
  inviter.directPaidCount = (inviter.directPaidCount || 0) + 1
  if (inviter.directPaidCount >= 3 && !inviter.hasWeb) {
    inviter.hasWeb = true
    inviter.anchorId = inviter.id
  }
  saveUser(inviter)

  // 2) 计算锚点并返回作为见点接收者
  const recipient = findAnchor(inviter.id, getUser, platformId)
  return recipient
}

/**
 * 兼容性：保留原 computeSeeingRecipient（纯函数）
 * 用于“无数据库环境/单次计算”：
 * - 输入直推链 uplines（从近到远）
 * - 输入已拥有网体的账号集合 hasNetworkIds
 * 返回最近的“已成网”账号 ID，找不到则 null
 *
 * 注意：这只是静态判定，不含“前二紧缩、第3成网”的动态计数；真实业务应优先使用 settleSeeing/findAnchor。
 */
export function computeSeeingRecipient(
  uplines: (string | null | undefined)[] = [],
  hasNetworkIds?: string[] | Set<string>
): string | null {
  if (!uplines?.length) return null
  const set: Set<string> | null =
    hasNetworkIds instanceof Set
      ? (hasNetworkIds as Set<string>)
      : Array.isArray(hasNetworkIds)
      ? new Set((hasNetworkIds as (string | null | undefined)[]).filter(Boolean) as string[])
      : null

  if (!set || set.size === 0) return null
  for (const uid of uplines) {
    const id = uid ? String(uid) : ''
    if (!id) continue
    if (set.has(id)) return id
  }
  return null
}

/** 平级见点分配条目 */
export type PeerPayout = { to: string; amount: number; level: number }

/**
 * 纯函数版平级见点：当某人“获得见点奖”时，沿其上级链向上精确 5 级；
 * 每级固定 2U；若该级不上线无网体，则将该 2U 紧缩上推到最近“已成网”的锚点；
 * 如整条向上链无人成网，归平台。
 *
 * 参数：
 * - uplines: 从见点获奖者的“直推开始”的上行链（[直推, 间推, 第3级, 第4级, 第5级, ...]）
 * - hasNetworkIds: 已拥有网体的账号集合
 * - levels: 默认 5
 * - amountPerLevel: 默认 2
 * - platformId: 兜底账号（默认 'PLATFORM'）
 */
export function computePeerRecipientsOnSeeing(
  uplines: (string | null | undefined)[] = [],
  _hasNetworkIds?: string[] | Set<string>,
  levels = 5,
  amountPerLevel = 2
): PeerPayout[] {
  // 串糖葫芦：只按直推链前 N 层逐层各 2U；无层则不发，不做补存、不兜底平台
  const res: PeerPayout[] = []
  if (!levels || amountPerLevel <= 0) return res
  const max = Math.min(levels, uplines?.length || 0)
  for (let lvl = 1; lvl <= max; lvl++) {
    const id = uplines![lvl - 1]
    const to = id ? String(id) : ''
    if (!to) continue
    res.push({ to, amount: amountPerLevel, level: lvl })
  }
  return res
}

/**
 * 事件版平级见点结算：当 seeingWinnerId 获得见点奖后，立即调用本函数产生平级见点分配。
 * - 从 seeingWinnerId 的“直推”开始向上精确 5 级；
 * - 对每级执行“若不上线未成网，则紧缩到最近锚点；都没有则平台”；
 * - 返回 [{to, amount:2, level:1..5}, ...]
 */
export function settlePeerOnSeeing(
  seeingWinnerId: string,
  opts: {
    getUser: (id: string) => UserLite | null
    levels?: number
    amountPerLevel?: number
  }
): PeerPayout[] {
  // 串糖葫芦：仅按直推链逐层直付，不找锚点、不兜底平台
  const { getUser, levels = 5, amountPerLevel = 2 } = opts
  const res: PeerPayout[] = []
  if (!seeingWinnerId) return res

  const winner = getUser(String(seeingWinnerId))
  if (!winner) return res

  // 采集从“直推”开始的上行链，最多 levels 层
  let cur = winner.inviterId ? getUser(String(winner.inviterId)) : null
  const uplines: string[] = []
  while (cur && uplines.length < levels) {
    uplines.push(cur.id)
    cur = cur.inviterId ? getUser(String(cur.inviterId)) : null
  }

  const max = Math.min(levels, uplines.length)
  for (let lvl = 1; lvl <= max; lvl++) {
    const to = uplines[lvl - 1]
    if (!to) continue
    res.push({ to, amount: amountPerLevel, level: lvl })
  }

  return res
}