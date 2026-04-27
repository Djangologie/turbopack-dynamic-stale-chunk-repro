import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface Item {
  id: string
  title: string
  category: string
}

interface ItemStore {
  items: Item[]
  addItem: (item: Item) => void
  setItems: (items: Item[]) => void
}

/**
 * Zustand store with persist middleware (localStorage).
 *
 * BUG TRIGGER: On first visit, store is empty → server and client match.
 * On subsequent visits, the store is hydrated from localStorage with items
 * from the previous session. The server still renders with an empty store,
 * causing a structural hydration mismatch that triggers React 19's recovery
 * mechanism — which corrupts the DOM when combined with stale dynamic chunks.
 */
export const useItemStore = create<ItemStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) => set((s) => ({ items: [...s.items, item] })),
      setItems: (items) => set({ items }),
    }),
    { name: "item-store" }
  )
)
