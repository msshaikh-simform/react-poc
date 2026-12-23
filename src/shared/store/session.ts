import { create } from 'zustand'

export type Permission = 'materials.write' | 'materials.delete' | 'quotes.write'

export interface Session {
  accessToken: string
  user: { name: string; role: 'Admin' | 'Viewer'; permissions: Permission[] }
}

interface SessionStore {
  accessToken: string | null
  user: Session['user'] | null
  set: (session: Session) => void
  clear: () => void
}

// #region token-memory
// Access token lives in memory only (never localStorage: any script could read it)
export const useSession = create<SessionStore>((set) => ({
  accessToken: null,
  user: null,
  set: ({ accessToken, user }) => set({ accessToken, user }),
  clear: () => set({ accessToken: null, user: null }),
}))
// #endregion token-memory
