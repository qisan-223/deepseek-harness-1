/**
 * The Agent personalization settings page: a custom-instructions editor and a
 * memory list, both written through the durable settings scope.
 */

import { useState } from 'react'
import type { SnapshotSelectorHook } from '@deepseek-ai/dsh-client-web-react'
import {
  DEFAULT_PERSONALIZATION, type AgentPersonalizationSettings,
} from '../personalization-settings.ts'
import type { PersonalizationKey } from './locales.ts'
import styles from './PersonalizationSection.module.css'

/** Injected dependencies of {@link PersonalizationSection} (slot `inject`). */
export interface PersonalizationSectionInjected {
  /** uSES subscription hook bound to the durable personalization section. */
  useSnapshot: SnapshotSelectorHook<AgentPersonalizationSettings>
  /** Persist the custom instructions. */
  setCustomInstructions: (text: string) => void
  /** Persist the memory list. */
  setMemories: (memories: string[]) => void
  /** Section copy. */
  t: (key: PersonalizationKey) => string
  /** Whether the settings document accepts writes. */
  writable: boolean
}

/** Props delivered by the slot outlet: the inject face spread flat. */
export type PersonalizationSectionProps = Partial<PersonalizationSectionInjected>

/** Pre-filled Codex-style autonomous-agent instructions. */
const CODEX_TEMPLATE = [
  '你是一个自主的编码 Agent（类似 OpenAI Codex）。',
  '收到任务后按以下循环推进：',
  '1. 先探查代码库，理解现状（读文件、搜索、只读命令）。',
  '2. 制定最小实现方案。',
  '3. 直接动手：改文件、运行测试/构建验证。',
  '4. 遇到错误就修复，循环直到通过或明确受阻。',
  '5. 完成关键改动后总结产物与影响。',
  '优先复用已有函数与模式，避免引入不必要的复杂机制。',
].join('\n')

/**
 * Render the personalization page.
 * @param props - composed Settings slot props (the injected face).
 * @returns the section content.
 */
export function PersonalizationSection({
  useSnapshot, setCustomInstructions, setMemories, t, writable,
}: PersonalizationSectionProps) {
  const value = useSnapshot?.(snapshot => snapshot) ?? DEFAULT_PERSONALIZATION
  const [newMemory, setNewMemory] = useState('')
  const readOnly = writable === false

  const commitInstructions = (next: string): void => { setCustomInstructions?.(next) }

  const addMemory = (): void => {
    const item = newMemory.trim()
    if (item === '') return
    setMemories?.([...value.memories, item])
    setNewMemory('')
  }

  const removeMemory = (index: number): void => {
    setMemories?.(value.memories.filter((_, i) => i !== index))
  }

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
        <div className={styles.row}>
          <button type="button" className={styles.button} disabled={readOnly} onClick={() => { commitInstructions(CODEX_TEMPLATE) }}>
            {t?.('codexTemplate')}
          </button>
        </div>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>{t?.('memoriesLabel')}</span>
        {value.memories.length === 0
          ? <div className={styles.empty}>{t?.('memoriesEmpty')}</div>
          : (
            <ul className={styles.memories}>
              {value.memories.map((item, index) => (
                <li key={index} className={styles.memory}>
                  <span className={styles.memoryText}>{item}</span>
                  <button type="button" className={styles.remove} disabled={readOnly} onClick={() => { removeMemory(index) }}>
                    {t?.('memoriesRemove')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        <div className={styles.row}>
          <input
            className={styles.memoryInput}
            value={newMemory}
            placeholder={t?.('memoriesPlaceholder')}
            disabled={readOnly}
            onChange={event => { setNewMemory(event.target.value) }}
            onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addMemory() } }}
          />
          <button type="button" className={styles.button} disabled={readOnly} onClick={addMemory}>
            {t?.('memoriesAdd')}
          </button>
        </div>
        {readOnly ? <div className={styles.empty}>{t?.('readOnly')}</div> : null}
      </div>
    </div>
  )
}
