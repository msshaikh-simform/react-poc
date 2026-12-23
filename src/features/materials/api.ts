import { api } from '../../shared/api/client'
import type { Material, MaterialInput, Note, Paged, PricePoint } from './types'

// #region typed-api
// One typed function per call. Components never build URLs.
export const materialsApi = {
  list: (params: URLSearchParams, signal?: AbortSignal) =>
    api<Paged<Material>>(`/materials?${params}`, { signal }),
  all: (signal?: AbortSignal) => api<Material[]>('/materials/all', { signal }),
  get: (id: number, signal?: AbortSignal) => api<Material>(`/materials/${id}`, { signal }),
  history: (id: number, signal?: AbortSignal) => api<PricePoint[]>(`/materials/${id}/history`, { signal }),
  create: (input: MaterialInput) => api<Material>('/materials', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: MaterialInput, version: string) =>
    api<Material>(`/materials/${id}`, { method: 'PUT', headers: { 'If-Match': version }, body: JSON.stringify(input) }),
  remove: (id: number) => api<void>(`/materials/${id}`, { method: 'DELETE' }),
  notes: (id: number, signal?: AbortSignal) => api<Note[]>(`/materials/${id}/notes`, { signal }),
  addNote: (id: number, text: string, author: string) =>
    api<Note>(`/materials/${id}/notes`, { method: 'POST', body: JSON.stringify({ text, author }) }),
}
// #endregion typed-api
