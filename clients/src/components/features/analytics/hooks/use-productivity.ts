import { useQuery, type UseQueryOptions } from '@tanstack/react-query'
import { analyticsApi } from '../api'
import type { GetProductivityRequest } from '../../../../types/requests/analytics'
import type { ProductivityResponse } from '../../../../types/responses/analytics'

const queryKeys = {
  productivity: (range: 'week' | 'month', userId?: string) => ['analytics', 'productivity', range, userId ?? 'all'] as const,
}

export function useProductivity(
  params: GetProductivityRequest,
  options?: Omit<UseQueryOptions<ProductivityResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ProductivityResponse | null>({
    queryKey: queryKeys.productivity(params.range, params.userId),
    queryFn: () => analyticsApi.getProductivityChart(params),
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export { queryKeys as analyticsProductivityKeys }

