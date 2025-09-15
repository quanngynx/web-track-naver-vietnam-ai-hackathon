import { useQuery, type UseQueryOptions } from '@tanstack/react-query'
import { analyticsApi } from '../api'
import type { GetCompletionRateRequest } from '../../../../types/requests/analytics'
import type { CompletionRateResponse } from '../../../../types/responses/analytics'

const queryKeys = {
  completionRate: (userId?: string) => ['analytics', 'completion-rate', userId ?? 'all'] as const,
}

export function useCompletionRate(
  params: GetCompletionRateRequest = {},
  options?: Omit<UseQueryOptions<CompletionRateResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<CompletionRateResponse | null>({
    queryKey: queryKeys.completionRate(params.userId),
    queryFn: () => analyticsApi.getCompletionRate(params),
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export { queryKeys as analyticsQueryKeys }

