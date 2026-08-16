/**
 * Host half: registers the durable settings namespace and the standing prompt
 * section that reads it live on every assembly. Loaded as a host row by the
 * web-app bundle; the browser half (`./client`) owns the settings page.
 */

import type { Context } from '@deepseek-ai/cordis'
import { installSettingsSection, settingsNamespace } from '@deepseek-ai/dsh-settings'
import type {} from '@deepseek-ai/dsh-system-prompt'
import {
  AGENT_PERSONALIZATION_NAMESPACE, AgentPersonalizationSchema, DEFAULT_PERSONALIZATION,
  renderPersonalization, type AgentPersonalizationSettings,
} from './personalization-settings.ts'

export {
  AGENT_PERSONALIZATION_NAMESPACE, AgentPersonalizationSchema, DEFAULT_PERSONALIZATION,
  renderPersonalization, type AgentPersonalizationSettings,
} from './personalization-settings.ts'

/** Prompt-section identity, ordered just after the deployment persona (order 0). */
export const PERSONALIZATION_SECTION = 'agent:personalization'
export const PERSONALIZATION_ORDER = 5

/** Host plugin name. */
export const name = 'agent-personalization'

/**
 * Register the durable section (when a settings provider exists) and the
 * standing prompt section reading it live on every prompt assembly.
 * @param ctx - host root context.
 */
export function apply(ctx: Context): void {
  let source: () => AgentPersonalizationSettings = () => DEFAULT_PERSONALIZATION
  installSettingsSection(
    ctx,
    settingsNamespace(AGENT_PERSONALIZATION_NAMESPACE),
    AgentPersonalizationSchema,
    DEFAULT_PERSONALIZATION,
    { setSource: (current) => { source = current }, onChange: () => {} },
  )
  ctx.inject(['systemPrompt'], (promptCtx) => {
    promptCtx.systemPrompt.section({
      name: PERSONALIZATION_SECTION,
      order: PERSONALIZATION_ORDER,
      text: () => renderPersonalization(source()),
    })
  })
}
