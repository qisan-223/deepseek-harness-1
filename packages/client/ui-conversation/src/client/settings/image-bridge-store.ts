/** Store for the General Settings image-bridge switch. */
import { defineStore, type EngineStoreHandle } from '@deepseek-ai/dsh-client-runtime/client'

/** Settings-row state mirrored from the Host-backed conversation scope. */
export interface ImageBridgeRowState {
  enabled: boolean
}

export type ImageBridgeRowStore = EngineStoreHandle<ImageBridgeRowState, {
  sync: (draft: ImageBridgeRowState, enabled: boolean) => void
}>

/** Create one root-scoped image-bridge row store. */
export function createImageBridgeRowStore(): ImageBridgeRowStore {
  return defineStore({
    init: (): ImageBridgeRowState => ({ enabled: true }),
    actions: {
      sync: (draft, enabled: boolean) => { draft.enabled = enabled },
    },
  })
}
