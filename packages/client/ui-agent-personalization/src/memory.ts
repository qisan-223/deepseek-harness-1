/** Memory engine: typed records, scoring retrieval, and contradiction resolution. */

/** The closed set of memory kinds EchoCore-style systems carry. */
export const MEMORY_TYPES = ['fact', 'preference', 'decision', 'todo', 'insight'] as const
export type MemoryType = (typeof MEMORY_TYPES)[number]

/** One durable memory record with full source tracing. */
export interface MemoryRecord {
  id: string
  type: MemoryType
  content: string
  /** Session that produced the memory, when known. */
  sourceSessionId?: string
  createdAt: number
  updatedAt: number
  /** 0..1 salience; affects the decay half-life. */
  importance: number
  lastAccessedAt: number
  archived: boolean
}

/** Default time-importance half-life for a neutral (importance 0.5) record. */
const BASE_HALF_LIFE_MS = 14 * 24 * 3600 * 1000

/** Decay half-life scales with importance: important facts fade slower. */
function halfLife(record: MemoryRecord): number {
  const importance = Math.min(1, Math.max(0, record.importance))
  return BASE_HALF_LIFE_MS * (0.5 + importance)
}

/** Normalize CJK/ASCII text into lowercase word tokens (CJK bigrams + latin words). */
export function tokenize(text: string): string[] {
  const lower = String(text).toLowerCase()
  const latin = lower.match(/[a-z0-9]+/g) ?? []
  const cjk = (lower.match(/[\u4e00-\u9fff]/g) ?? []).join('')
  const bigrams: string[] = []
  for (let i = 0; i + 1 < cjk.length; i += 1) bigrams.push(cjk.slice(i, i + 2))
  return [...latin, ...bigrams]
}

/** Jaccard similarity between two token sets (0..1). */
export function jaccard(a: readonly string[], b: readonly string[]): number {
  const setA = new Set(a)
  const setB = new Set(b)
  if (setA.size === 0 && setB.size === 0) return 0
  let inter = 0
  for (const token of setA) if (setB.has(token)) inter += 1
  return inter / (setA.size + setB.size - inter)
}

/** Keyword relevance of a record's content to a query token set. */
export function relevance(record: MemoryRecord, queryTokens: readonly string[]): number {
  if (queryTokens.length === 0) return 1
  const contentTokens = tokenize(record.content)
  if (contentTokens.length === 0) return 0
  const querySet = new Set(queryTokens)
  let hits = 0
  for (const token of contentTokens) if (querySet.has(token)) hits += 1
  return Math.min(1, hits / querySet.size)
}

/**
 * Score one record: relevance × time-importance, where time-importance is
 * `importance` modulated by an importance-adaptive half-life decay plus a
 * small recency floor so recently-touched facts are never fully forgotten.
 */
export function scoreMemory(record: MemoryRecord, now: number, queryTokens: readonly string[]): number {
  if (record.archived) return 0
  const importance = Math.min(1, Math.max(0, record.importance))
  const age = Math.max(0, now - Math.max(record.updatedAt, record.lastAccessedAt))
  const decay = Math.pow(0.5, age / halfLife(record))
  const timeImportance = importance * (0.4 + 0.6 * decay)
  const rel = relevance(record, queryTokens)
  return timeImportance * (0.3 + 0.7 * rel)
}

/** Whether a same-type new statement should supersede an older one. */
export function shouldSupersede(oldRecord: MemoryRecord, next: MemoryRecord): boolean {
  if (oldRecord.type !== next.type || oldRecord.archived) return false
  return jaccard(tokenize(oldRecord.content), tokenize(next.content)) >= 0.7
}

/** Select the active memories to inject, budgeted to the top-K by score. */
export function selectMemories(
  memories: readonly MemoryRecord[],
  now: number,
  query: string,
  budget: number,
): MemoryRecord[] {
  const queryTokens = tokenize(query)
  return memories
    .filter((record) => !record.archived && record.content.trim() !== '')
    .map((record) => ({ record, score: scoreMemory(record, now, queryTokens) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, budget)
    .filter((entry) => entry.score > 0)
    .map((entry) => entry.record)
}

/** Render the injected memory block for a set of records. */
export function renderMemories(memories: readonly MemoryRecord[]): string {
  if (memories.length === 0) return ''
  const lines = memories.map((record) => `- [${record.type}] ${record.content}`)
  return `## 长期记忆 (facts to always remember)\n\n${lines.join('\n')}`
}
