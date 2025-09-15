import { useQuery, type UseQueryOptions } from '@tanstack/react-query'
import { analyticsApi } from '../api'
import type { GetTimeUsageRequest } from '../../../../types/requests/analytics'
import type { TimeUsageResponse } from '../../../../types/responses/analytics'

const queryKeys = {
  timeUsage: (userId?: string) => ['analytics', 'time-usage', userId ?? 'all'] as const,
}

export function useTimeUsage(
  params: GetTimeUsageRequest = {},
  options?: Omit<UseQueryOptions<TimeUsageResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<TimeUsageResponse | null>({
    queryKey: queryKeys.timeUsage(params.userId),
    queryFn: () => analyticsApi.getTimeUsage(params),
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

export { queryKeys as analyticsTimeUsageKeys }

