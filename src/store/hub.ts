import { create } from 'zustand'
import { dayKey, emptyDoc, normalizeDoc } from '@/lib/core'
import { loadDoc, requestPersistentStorage, saveDoc } from '@/lib/storage'
import type { HubDoc } from '@/lib/types'

type SaveState = 'saved' | 'saving' | 'error'

interface HubState {
  doc: HubDoc
  ready: boolean
  save: SaveState
  load: () => Promise<void>
  /** Apply a change. The recipe gets a structured clone it may mutate. */
  update: (recipe: (draft: HubDoc) => void) => void
  replace: (doc: HubDoc) => void
}

let timer: ReturnType<typeof setTimeout> | undefined

export const useHub = create<HubState>((set, get) => {
  const persist = () => {
    clearTimeout(timer)
    set({ save: 'saving' })
    timer = setTimeout(async () => {
      try {
        await saveDoc(get().doc)
        set({ save: 'saved' })
      } catch {
        set({ save: 'error' })
      }
    }, 250)
  }
  return {
    doc: emptyDoc(),
    ready: false,
    save: 'saved',
    async load() {
      try {
        const stored = await loadDoc()
        set({ doc: normalizeDoc(stored, dayKey()), ready: true })
      } catch {
        set({ ready: true, save: 'error' })
      }
      void requestPersistentStorage()
    },
    update(recipe) {
      const draft = structuredClone(get().doc)
      recipe(draft)
      set({ doc: draft })
      persist()
    },
    replace(doc) {
      set({ doc })
      persist()
    },
  }
})

export async function saveNow() {
  clearTimeout(timer)
  await saveDoc(useHub.getState().doc)
}
