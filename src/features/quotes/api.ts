import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/client'
import type { NewQuote, Quote, QuoteStatus } from './types'

export const quoteKeys = { all: ['quotes'] as const }

export const useQuotes = () =>
  useQuery({ queryKey: quoteKeys.all, queryFn: ({ signal }) => api<Quote[]>('/quotes', { signal }) })

export function useCreateQuote() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (quote: NewQuote) => api<Quote>('/quotes', { method: 'POST', body: JSON.stringify(quote) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: quoteKeys.all }),
  })
}

// #region optimistic
export function useSetStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: QuoteStatus }) =>
      api<void>(`/quotes/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: quoteKeys.all })
      const previous = queryClient.getQueryData<Quote[]>(quoteKeys.all) // snapshot
      queryClient.setQueryData<Quote[]>(quoteKeys.all, (old) =>
        old?.map((q) => (q.id === id ? { ...q, status } : q)),
      )
      return { previous }
    },
    onError: (_error, _vars, context) => queryClient.setQueryData(quoteKeys.all, context?.previous), // roll back
    onSettled: () => queryClient.invalidateQueries({ queryKey: quoteKeys.all }),
  })
}
// #endregion optimistic
