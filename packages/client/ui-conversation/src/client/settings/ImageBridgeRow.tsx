/** General Settings row for the optional GLM image-description bridge. */
import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots'
import type { ConversationKey } from '../locales.ts'
import css from './EnterBehaviorRow.module.css'
import type { ImageBridgeRowStore } from './image-bridge-store.ts'

/** Registration-side preference face. */
export interface ImageBridgeRowInjected {
  setImageBridgeEnabled: (enabled: boolean) => void
}

/** Full Settings-row props. */
export type ImageBridgeRowProps =
  PropsRuntime<'settings.general.item'>
  & PropsLocale<'conversation'>
  & PropsStore<ImageBridgeRowStore>
  & ImageBridgeRowInjected

/** Render the image bridge switch. */
export function ImageBridgeRow({ useStore, setImageBridgeEnabled, t }: ImageBridgeRowProps) {
  const enabled = useStore(s => s.enabled)
  return (
    <div className={css.row}>
      <div className={css.rowText}>
        <div className={css.title}>{t('settings.imageBridge.title' as ConversationKey)}</div>
        <div className={css.desc}>{t('settings.imageBridge.description' as ConversationKey)}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        className={css.switch}
        onClick={() => { setImageBridgeEnabled(!enabled) }}
      >
        <span className={css.switchThumb} />
        <span className={css.srOnly}>{t((enabled ? 'settings.imageBridge.on' : 'settings.imageBridge.off') as ConversationKey)}</span>
      </button>
    </div>
  )
}
