/**
 * The Agent personalization settings page: a custom-instructions editor plus a
 * typed, searchable, archivable local-memory list, written through the durable
 * settings scope.
 */

import { useState } from 'react'
import type { SnapshotSelectorHook } from '@deepseek-ai/dsh-client-web-react'
import {
  DEFAULT_PERSONALIZATION, MEMORY_TYPES,
  type AgentPersonalizationSettings, type MemoryRecord, type MemoryType,
} from '../personalization-settings.ts'
import type { PersonalizationKey } from './locales.ts'
import styles from './PersonalizationSection.module.css'

/** Injected dependencies of {@link PersonalizationSection} (slot `inject`). */
export interface PersonalizationSectionInjected {
  /** uSES subscription hook bound to the durable personalization section. */
  useSnapshot: SnapshotSelectorHook<AgentPersonalizationSettings>
  /** Persist the custom instructions. */
  setCustomInstructions: (text: string) => void
  /** Persist the local-memory switch. */
  setMemoryEnabled: (on: boolean) => void
  /** Persist the whole typed memory list. */
  setMemories: (memories: MemoryRecord[]) => void
  /** Section copy. */
  t: (key: PersonalizationKey) => string
  /** Whether the settings document accepts writes. */
  writable: boolean
}

/** Props delivered by the slot outlet: the inject face spread flat. */
export type PersonalizationSectionProps = Partial<PersonalizationSectionInjected>

/** Locale key for a memory type badge. */
function typeKey(type: MemoryType): PersonalizationKey {
  return `type${type.charAt(0).toUpperCase()}${type.slice(1)}` as PersonalizationKey
}

/** Style for the small type badge. */
const badgeStyle: React.CSSProperties = {
  fontSize: 11, padding: '2px 6px', borderRadius: 4,
  border: '1px solid rgba(127,127,127,0.35)', opacity: 0.85, flexShrink: 0,
}

/**
 * Render the personalization page.
 * @param props - composed Settings slot props (the injected face).
 * @returns the section content.
 */
export function PersonalizationSection({
  useSnapshot, setCustomInstructions, setMemoryEnabled, setMemories, t, writable,
}: PersonalizationSectionProps) {
  const value = useSnapshot?.(snapshot => snapshot) ?? DEFAULT_PERSONALIZATION
  const [newMemory, setNewMemory] = useState('')
  const [newType, setNewType] = useState<MemoryType>('fact')
  const [query, setQuery] = useState('')
  const readOnly = writable === false

  const commitInstructions = (next: string): void => { setCustomInstructions?.(next) }
  const toggleMemory = (): void => { setMemoryEnabled?.(!value.memoryEnabled) }

  const addMemory = (): void => {
    const content = newMemory.trim()
    if (content === '') return
    const now = Date.now()
    const record: MemoryRecord = {
      id: `${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      type: newType,
      content,
      createdAt: now,
      updatedAt: now,
      importance: 0.5,
      lastAccessedAt: now,
      archived: false,
    }
    setMemories?.([...value.memories, record])
    setNewMemory('')
  }

  const toggleArchive = (id: string): void => {
    setMemories?.(value.memories.map(item => item.id === id ? { ...item, archived: !item.archived } : item))
  }
  const removeMemory = (id: string): void => {
    setMemories?.(value.memories.filter(item => item.id !== id))
  }

  const q = query.trim().toLowerCase()
  const visible = value.memories.filter(item =>
    q === '' || item.content.toLowerCase().includes(q) || item.type.includes(q))

  return (
    <div className={styles.section}>
      <div className={styles.heading}>
        <div className={styles.title}>{t?.('title')}</div>
        <div className={styles.desc}>{t?.('description')}</div>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>{t?.('instructionsLabel')}</span>
        <textarea
          className={styles.textarea}
          value={value.customInstructions}
          placeholder={t?.('instructionsPlaceholder')}
          disabled={readOnly}
          onChange={event => { commitInstructions(event.target.value) }}
        />
      </div>

      <div className={styles.field}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{t?.('memoryEnableLabel')}</div>
            <div className={styles.desc}>{t?.('memoryEnableDescription')}</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={value.memoryEnabled}
            disabled={readOnly}
            onClick={toggleMemory}
            style={{
              position: 'relative', width: 42, height: 24, borderRadius: 12,
              border: 'none', cursor: 'pointer', padding: 0, flexShrink: 0,
              background: value.memoryEnabled ? '#10a37f' : 'rgba(127,127,127,0.4)',
              transition: 'background 0.15s',
            }}
          >
            <span style={{
              position: 'absolute', top: 3, width: 18, height: 18, borderRadius: 9,
              background: '#fff', left: value.memoryEnabled ? 21 : 3, transition: 'left 0.15s',
            }} />
          </button>
        </div>

        {value.memoryEnabled ? (
          <>
            <div className={styles.desc}>{t?.('memoryHint')}</div>
            <input
              className={styles.memoryInput}
              value={query}
              placeholder={t?.('memoriesSearchPlaceholder')}
              onChange={event => { setQuery(event.target.value) }}
            />
            {visible.length === 0
              ? <div className={styles.empty}>{t?.('memoriesEmpty')}</div>
              : (
                <ul className={styles.memories}>
                  {visible.map(item => (
                    <li key={item.id} className={styles.memory} style={{ opacity: item.archived ? 0.55 : 1 }}>
                      <span style={badgeStyle}>{t?.(typeKey(item.type))}</span>
                      <span className={styles.memoryText} style={{ textDecoration: item.archived ? 'line-through' : undefined }}>
                        {item.content}
                      </span>
                      <button type="button" className={styles.remove} disabled={readOnly} onClick={() => { toggleArchive(item.id) }}>
                        {t?.(item.archived ? 'memoriesUnarchive' : 'memoriesArchive')}
                      </button>
                      <button type="button" className={styles.remove} disabled={readOnly} onClick={() => { removeMemory(item.id) }}>
                        {t?.('memoriesRemove')}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            <div className={styles.row}>
              <select
                value={newType}
                disabled={readOnly}
                onChange={event => { setNewType(event.target.value as MemoryType) }}
                style={{
                  padding: 8, borderRadius: 8, border: '1px solid rgba(127,127,127,0.4)',
                  background: 'transparent', color: 'inherit', font: 'inherit',
                }}
              >
                {MEMORY_TYPES.map(type => (
                  <option key={type} value={type}>{t?.(typeKey(type))}</option>
                ))}
              </select>
              <input
                className={styles.memoryInput}
                value={newMemory}
                placeholder={t?.('memoriesTypePlaceholder')}
                disabled={readOnly}
                onChange={event => { setNewMemory(event.target.value) }}
                onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addMemory() } }}
              />
              <button type="button" className={styles.button} disabled={readOnly} onClick={addMemory}>
                {t?.('memoriesAdd')}
              </button>
            </div>
          </>
        ) : null}

        {readOnly ? <div className={styles.empty}>{t?.('readOnly')}</div> : null}
      </div>
    </div>
  )
}
