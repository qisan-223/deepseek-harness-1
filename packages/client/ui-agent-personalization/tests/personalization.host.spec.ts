import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PERSONALIZATION, renderPersonalization, type AgentPersonalizationSettings,
} from '../src/personalization-settings.ts'

describe('renderPersonalization', () => {
  it('drops the section when nothing is configured', () => {
    expect(renderPersonalization(DEFAULT_PERSONALIZATION)).toBe('')
    expect(renderPersonalization({ customInstructions: '   ', memories: ['  ', ''] })).toBe('')
  })

  it('renders instructions and memories together', () => {
    const value: AgentPersonalizationSettings = {
      customInstructions: 'Be an autonomous coding agent.',
      memories: ['Prefer Chinese replies.'],
    }
    const text = renderPersonalization(value)
    expect(text).toContain('Be an autonomous coding agent.')
    expect(text).toContain('Prefer Chinese replies.')
    expect(text).toContain('用户自定义指令')
    expect(text).toContain('长期记忆')
  })
})
