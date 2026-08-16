/** Shared durable schema and rendering for the agent-personalization feature. */

import z from '@deepseek-ai/schemastery'
import {
  MEMORY_TYPES, renderMemories, selectMemories, type MemoryRecord,
} from './memory.ts'

export {
  MEMORY_TYPES, jaccard, relevance, renderMemories, scoreMemory, selectMemories,
  shouldSupersede, tokenize, type MemoryRecord, type MemoryType,
} from './memory.ts'

/** Settings namespace owned by the agent-personalization plugin. */
export const AGENT_PERSONALIZATION_NAMESPACE = 'agent-personalization'

/** Durable section: the user's standing custom instructions and typed memories. */
export interface AgentPersonalizationSettings {
  /** Standing instructions injected into every agent's system prompt. */
  customInstructions: string
  /** Whether local memory is enabled (extraction + injection). */
  memoryEnabled: boolean
  /** Durable typed memory records. */
  memories: MemoryRecord[]
}

const MemoryTypeSchema = z.union([...MEMORY_TYPES])

const MemoryRecordSchema: z<MemoryRecord> = z.object({
  id: z.string(),
  type: MemoryTypeSchema,
  content: z.string(),
  sourceSessionId: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  importance: z.number(),
  lastAccessedAt: z.number(),
  archived: z.boolean(),
})

/** Durable section schema; also the wire envelope the browser scope validates against. */
export const AgentPersonalizationSchema: z<AgentPersonalizationSettings> = z.object({
  customInstructions: z.string().default(''),
  memoryEnabled: z.boolean().default(false),
  memories: z.array(MemoryRecordSchema).default([]),
})

/** Empty section: nothing configured, so the prompt section renders no text. */
export const DEFAULT_PERSONALIZATION: AgentPersonalizationSettings = {
  customInstructions: '',
  memoryEnabled: false,
  memories: [],
}

/**
 * Render the standing prompt-section text from the resolved settings, injecting
 * custom instructions plus the top-K active memories. Empty result drops the
 * section at assembly (matching the persona registry's empty-text behavior).
 */
export function renderPersonalization(
  value: AgentPersonalizationSettings,
  now: number,
  query: string,
  memoryBudget: number,
): string {
  const instructions = (value.customInstructions ?? '').trim()
  const memories = value.memoryEnabled === true
    ? selectMemories(value.memories ?? [], now, query, memoryBudget)
    : []
  if (instructions === '' && memories.length === 0) return ''
  const blocks: string[] = []
  if (instructions !== '') {
    blocks.push(`## 用户自定义指令 (custom instructions)\n\n${instructions}`)
  }
  if (memories.length > 0) blocks.push(renderMemories(memories))
  return blocks.join('\n\n')
}
