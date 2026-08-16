/** Browser half: the Agent personalization settings section. */

import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import {
  createSnapshotStore, type SettingsScope, type SnapshotStore,
} from '@deepseek-ai/dsh-client-runtime/client'
import { bindSnapshotSelector } from '@deepseek-ai/dsh-client-web-react'
// Type-only: the ctx.settingsScope Context merge.
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
// Type-only: pulls the ctx.remote merge used by settingsScope.bind.
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import {
  AGENT_PERSONALIZATION_NAMESPACE, DEFAULT_PERSONALIZATION,
  type AgentPersonalizationSettings, type MemoryRecord,
} from '../personalization-settings.ts'
import { PersonalizationSection, type PersonalizationSectionInjected } from './PersonalizationSection.tsx'
import { en, zh, type PersonalizationKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'settings.personalization': PersonalizationKey
  }
}

/** Dictionary namespace owned by this plugin. */
const NS = 'settings.personalization'

/** Services required by the personalization settings plugin. */
export const inject = ['slots', 'locale', 'settingsScope', 'connection', 'remote']

/**
 * Register the personalization section and bind its durable settings scope.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-agent-personalization: dictionaries')
  const t = ctx.locale.bind(NS)

  const scope: SettingsScope<AgentPersonalizationSettings> = ctx.settingsScope.bind<AgentPersonalizationSettings>({
    namespace: AGENT_PERSONALIZATION_NAMESPACE,
  })

  const store: SnapshotStore<AgentPersonalizationSettings> = createSnapshotStore(DEFAULT_PERSONALIZATION)
  const adopt = (): void => {
    const value = scope.getSnapshot().value
    if (value !== undefined) store.set(value)
  }
  scope.subscribe(adopt)
  adopt()

  const useSnapshot = bindSnapshotSelector(store)
  const setCustomInstructions = (text: string): void => {
    store.set({ ...store.getSnapshot(), customInstructions: text })
    void scope.set('customInstructions', text)
  }
  const setMemoryEnabled = (on: boolean): void => {
    store.set({ ...store.getSnapshot(), memoryEnabled: on })
    void scope.set('memoryEnabled', on)
  }
  const setMemories = (memories: MemoryRecord[]): void => {
    store.set({ ...store.getSnapshot(), memories })
    void scope.set('memories', memories)
  }
  const writable = scope.getSnapshot().writable

  const injected = (): PersonalizationSectionInjected => ({
    useSnapshot,
    setCustomInstructions,
    setMemoryEnabled,
    setMemories,
    t,
    writable,
  })

  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'agent-personalization',
    order: 30,
    label: () => t('nav'),
    inject: injected,
  }, PersonalizationSection))
}
