import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Preferences {
  theme: 'light' | 'dark'
  done: string[]
  toggleTheme: () => void
  toggleDone: (id: string) => void
  resetProgress: () => void
}

// #region zustand
// Global client state: small store, no Provider, components subscribe with a selector
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      theme: 'light',
      done: [],
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      toggleDone: (id) =>
        set((s) => ({
          done: s.done.includes(id) ? s.done.filter((x) => x !== id) : [...s.done, id],
        })),
      resetProgress: () => set({ done: [] }),
    }),
    { name: 'steeldesk-preferences' },
  ),
)
// #endregion zustand
