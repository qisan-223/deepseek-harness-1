import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PERSONALIZATION, renderPersonalization, scoreMemory, selectMemories,
  shouldSupersede, type AgentPersonalizationSettings, type MemoryRecord,
} from '../src/personalization-settings.ts'

const now = 1_800_000_000_000

function record(partial: Partial<MemoryRecord>): MemoryRecord {
  return {
    id: 'id', type: 'fact', content: 'x', createdAt: now, updatedAt: now,
    importance: 0.5, lastAccessedAt: now, archived: false, ...partial,
  }
}

describe('renderPersonalization', () => {
  it('drops the section when nothing is configured', () => {
    expect(renderPersonalization({ ...DEFAULT_PERSONALIZATION }, now, '', 8)).toBe('')
    expect(renderPersonalization({ ...DEFAULT_PERSONALIZATION, customInstructions: '   ' }, now, '', 8)).toBe('')
  })

  it('renders instructions and active typed memories', () => {
    const value: AgentPersonalizationSettings = {
      customInstructions: 'Be an autonomous coding agent.',
      memoryEnabled: true,
      memories: [record({ type: 'preference', content: 'Prefer Chinese replies.' })],
    }
    const text = renderPersonalization(value, now, '', 8)
    expect(text).toContain('Be an autonomous coding agent.')
    expect(text).toContain('Prefer Chinese replies.')
    expect(text).toContain('[preference]')
    expect(text).toContain('用户自定义指令')
    expect(text).toContain('长期记忆')
  })
})

describe('scoring and selection', () => {
  it('filters archived records and respects the budget', () => {
    const memories = [
      record({ id: 'a', content: 'one', importance: 1 }),
      record({ id: 'b', content: 'two', importance: 0.9 }),
      record({ id: 'c', content: 'three', importance: 0.8, archived: true }),
    ]
    const selected = selectMemories(memories, now, '', 2)
    expect(selected.map(r => r.id)).toEqual(['a', 'b'])
  })

  it('scores recent important records higher than stale ones', () => {
    const recent = record({ id: 'r', content: 'important', importance: 1, lastAccessedAt: now })
    const stale = record({ id: 's', content: 'important', importance: 1, updatedAt: now - 90 * 24 * 3600 * 1000, lastAccessedAt: now - 90 * 24 * 3600 * 1000 })
    expect(scoreMemory(recent, now, [])).toBeGreaterThan(scoreMemory(stale, now, []))
  })
})

describe('contradiction resolution', () => {
  it('supersedes same-type statements with identical content', () => {
    const old = record({ type: 'preference', content: '我喜欢喝咖啡' })
    const next = record({ type: 'preference', content: '我喜欢喝咖啡' })
    expect(shouldSupersede(old, next)).toBe(true)
  })

  it('does not supersede different types', () => {
    const old = record({ type: 'fact', content: '我喜欢喝咖啡' })
    const next = record({ type: 'preference', content: '我喜欢喝咖啡' })
    expect(shouldSupersede(old, next)).toBe(false)
  })

  it('does not supersede low-overlap same-type statements', () => {
    const old = record({ type: 'fact', content: '北京是中国的首都' })
    const next = record({ type: 'fact', content: '东京是日本的首都' })
    expect(shouldSupersede(old, next)).toBe(false)
  })
})
