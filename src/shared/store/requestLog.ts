import { create } from 'zustand'

export interface LoggedRequest {
  id: number
  method: string
  path: string
  status: number
  at: string
}

interface RequestLog {
  entries: LoggedRequest[]
  add: (r: Omit<LoggedRequest, 'id' | 'at'>) => void
  clear: () => void
}

let nextId = 1

export const useRequestLog = create<RequestLog>((set) => ({
  entries: [],
  add: (r) =>
    set((s) => ({
      entries: [{ ...r, id: nextId++, at: new Date().toLocaleTimeString() }, ...s.entries].slice(0, 30),
    })),
  clear: () => set({ entries: [] }),
}))
