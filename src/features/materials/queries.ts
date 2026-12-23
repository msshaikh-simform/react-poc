import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { materialsApi } from './api'
import type { Material, MaterialInput } from './types'

// #region query-keys
// Keys are the cache address. Invalidating ['materials'] refreshes everything below it.
export const materialKeys = {
  all: ['materials'] as const,
  list: (params: string) => [...materialKeys.all, 'list', params] as const,
  catalog: () => [...materialKeys.all, 'catalog'] as const,
  detail: (id: number) => [...materialKeys.all, 'detail', id] as const,
}
// #endregion query-keys

// #region use-query
export function useMaterials(params: URLSearchParams) {
  return useQuery({
    queryKey: materialKeys.list(params.toString()),
    queryFn: ({ signal }) => materialsApi.list(params, signal), // signal = auto cancel
    placeholderData: keepPreviousData, // old page stays visible while the next loads
  })
}
// #endregion use-query

export const useCatalog = () =>
  useQuery({ queryKey: materialKeys.catalog(), queryFn: ({ signal }) => materialsApi.all(signal) })

export const materialQuery = (id: number) => ({
  queryKey: materialKeys.detail(id),
  queryFn: ({ signal }: { signal: AbortSignal }) => materialsApi.get(id, signal),
})

// #region use-mutation
export function useSaveMaterial(material?: Material) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: MaterialInput) =>
      material ? materialsApi.update(material.id, input, material.updatedAt) : materialsApi.create(input),
    // mark cached lists stale so they refetch (also after a conflict, to get the newer version)
    onSettled: () => queryClient.invalidateQueries({ queryKey: materialKeys.all }),
  })
}
// #endregion use-mutation

export function useDeleteMaterial() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: materialsApi.remove,
    onSuccess: (_data, id) => queryClient.removeQueries({ queryKey: materialKeys.detail(id) }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: materialKeys.all }),
  })
}
