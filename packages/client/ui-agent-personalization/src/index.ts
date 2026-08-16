/**
 * Host half: durable settings namespace, typed-memory engine, and the standing
 * prompt section. Loaded as a host row by the web-app bundle; the browser half
 * (`./client`) owns the settings page.
 */

import type { Context } from '@deepseek-ai/cordis'
import { installSettingsSection, settingsNamespace } from '@deepseek-ai/dsh-settings'
import type {} from '@deepseek-ai/dsh-system-prompt'
// Type-only: pulls the agent/inbox/inserted event into the Events interface.
import type {} from '@deepseek-ai/dsh-agent'
import {
  AGENT_PERSONALIZATION_NAMESPACE, AgentPersonalizationSchema, DEFAULT_PERSONALIZATION,
  MEMORY_TYPES, renderPersonalization, shouldSupersede,
  type AgentPersonalizationSettings, type MemoryRecord, type MemoryType,
} from './personalization-settings.ts'

export {
  AGENT_PERSONALIZATION_NAMESPACE, AgentPersonalizationSchema, DEFAULT_PERSONALIZATION,
  MEMORY_TYPES, jaccard, relevance, renderMemories, renderPersonalization, scoreMemory,
  selectMemories, shouldSupersede, tokenize,
  type AgentPersonalizationSettings, type MemoryRecord, type MemoryType,
} from './personalization-settings.ts'

/** Prompt-section identity, ordered just after the deployment persona (order 0). */
export const PERSONALIZATION_SECTION = 'agent:personalization'
export const PERSONALIZATION_ORDER = 5

/** How many top-scored memories the standing section injects. */
const MEMORY_BUDGET = 8

/** Host plugin name. */
export const name = 'agent-personalization'

/** Generate a collision-resistant local id. */
function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

/** Clamp a numeric salience to 0..1. */
function clamp01(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return 0.5
  return Math.min(1, Math.max(0, n))
}

/** Extract the plain text of an inbox message from its content blocks. */
function extractText(message: unknown): string {
  if (!message || typeof message !== 'object') return ''
  const content = (message as { content?: unknown }).content
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((block) => {
        if (!block || typeof block !== 'object') return ''
        const b = block as { type?: unknown; text?: unknown }
        if (typeof b.text === 'string' && (b.type === 'text' || b.type === 'input_text')) return b.text
        return ''
      })
      .join('\n')
  }
  return ''
}

/** Trim trailing punctuation from a matched fact. */
function cleanFact(s: string | undefined): string {
  if (s === undefined) return ''
  return s.replace(/[。！？.!?；;，,]+$/, '').trim()
}

/** One rule-extracted memory candidate. */
interface ExtractedMemory {
  type: MemoryType
  content: string
}

/** Rule-based extraction: explicit remember/preference/name statements. */
function extractMemories(text: string): ExtractedMemory[] {
  const found: ExtractedMemory[] = []
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim()
    if (line === '') continue
    let m = line.match(/^(?:请|麻烦|帮我|请帮我)?记住[：:]?\s*(.+)$/)
    if (m) { const f = cleanFact(m[1]); if (f) found.push({ type: 'fact', content: f }); continue }
    m = line.match(/^(?:请|麻烦|帮我)?记下[：:]?\s*(.+)$/)
    if (m) { const f = cleanFact(m[1]); if (f) found.push({ type: 'fact', content: f }); continue }
    m = line.match(/^我的名字(?:是|叫)[：:]?\s*(.+)$/)
    if (m) { const f = cleanFact(m[1]); if (f) found.push({ type: 'fact', content: `我的名字是 ${f}` }); continue }
    m = line.match(/^(我(?:喜欢|偏好|习惯|不喜欢))[：:]?\s*(.+)$/)
    if (m) { const f = cleanFact(m[2]); if (f) found.push({ type: 'preference', content: `${m[1]} ${f}` }); continue }
  }
  return found
}

/**
 * Register the durable section, the rule-based extraction listener, and the
 * standing prompt section.
 * @param ctx - host root context.
 */
export function apply(ctx: Context): void {
  let state: AgentPersonalizationSettings = { ...DEFAULT_PERSONALIZATION }

  const persist = (next: AgentPersonalizationSettings): void => {
    state = next
    void ctx.get('settings')?.replace(settingsNamespace(AGENT_PERSONALIZATION_NAMESPACE), next)
  }

  const addMemory = (type: string, content: unknown, importance?: unknown): MemoryRecord | null => {
    if (state.memoryEnabled !== true) return null
    const text = String(content ?? '').trim()
    if (text === '') return null
    const now = Date.now()
    const record: MemoryRecord = {
      id: newId(),
      type: (MEMORY_TYPES as readonly string[]).includes(type) ? type as MemoryType : 'fact',
      content: text,
      createdAt: now,
      updatedAt: now,
      importance: clamp01(importance ?? 0.5),
      lastAccessedAt: now,
      archived: false,
    }
    const memories = state.memories.map((old) => (shouldSupersede(old, record) ? { ...old, archived: true } : old))
    memories.push(record)
    persist({ ...state, memories })
    return record
  }

  installSettingsSection(
    ctx,
    settingsNamespace(AGENT_PERSONALIZATION_NAMESPACE),
    AgentPersonalizationSchema,
    DEFAULT_PERSONALIZATION,
    {
      setSource: (current) => {
        const resolved = current()
        state = {
          customInstructions: resolved.customInstructions ?? '',
          memoryEnabled: resolved.memoryEnabled === true,
          memories: Array.isArray(resolved.memories) ? resolved.memories : [],
        }
      },
      onChange: () => {},
    },
  )

  // Rule-based auto-extraction from incoming user messages.
  ctx.on('agent/inbox/inserted', ({ message }) => {
    const text = extractText(message)
    if (text === '') return
    for (const candidate of extractMemories(text)) addMemory(candidate.type, candidate.content, 0.5)
  })

  ctx.inject(['systemPrompt'], (promptCtx) => {
    promptCtx.systemPrompt.section({
      name: PERSONALIZATION_SECTION,
      order: PERSONALIZATION_ORDER,
      text: () => renderPersonalization(state, Date.now(), '', MEMORY_BUDGET),
    })
  })
}
