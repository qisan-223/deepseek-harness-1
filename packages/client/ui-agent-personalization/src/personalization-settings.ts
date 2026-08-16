/** Shared durable schema and rendering for the agent-personalization feature. */

import z from '@deepseek-ai/schemastery'

/** Settings namespace owned by the agent-personalization plugin. */
export const AGENT_PERSONALIZATION_NAMESPACE = 'agent-personalization'

/** Durable section: the user's standing custom instructions and remembered facts. */
export interface AgentPersonalizationSettings {
  /** Standing instructions injected into every agent's system prompt. */
  customInstructions: string
  /** Remembered facts injected below the instructions. */
  memories: string[]
}

/** Durable section schema; also the wire envelope the browser scope validates against. */
export const AgentPersonalizationSchema: z<AgentPersonalizationSettings> = z.object({
  customInstructions: z.string().default(''),
  memories: z.array(z.string()).default([]),
})

/** Empty section: nothing configured, so the prompt section renders no text. */
export const DEFAULT_PERSONALIZATION: AgentPersonalizationSettings = {
  customInstructions: '',
  memories: [],
}

/**
 * Render the standing prompt-section text. An empty result drops the section
 * at assembly (matching the persona registry's empty-text behavior).
 */
export function renderPersonalization(value: AgentPersonalizationSettings): string {
  const instructions = (value.customInstructions ?? '').trim()
  const memories = (value.memories ?? []).map(item => item.trim()).filter(item => item !== '')
  if (instructions === '' && memories.length === 0) return ''
  const blocks: string[] = []
  if (instructions !== '') {
    blocks.push(`## 用户自定义指令 (custom instructions)\n\n${instructions}`)
  }
  if (memories.length > 0) {
    blocks.push(`## 长期记忆 (facts to always remember)\n\n${memories.map(item => `- ${item}`).join('\n')}`)
  }
  return blocks.join('\n\n')
}
