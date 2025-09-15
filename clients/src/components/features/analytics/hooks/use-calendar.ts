import { useQuery, type UseQueryOptions } from '@tanstack/react-query'
import { analyticsApi } from '../api'
import type {
  GetDayTasksRequest,
  GetWeekTasksRequest,
  GetMonthTasksRequest,
  GetCollisionsRequest,
} from '../../../../types/requests/analytics'
import type {
  DayTasksResponse,
  WeekTasksResponse,
  MonthTasksResponse,
  CollisionsResponse,
} from '../../../../types/responses/analytics'

export const calendarQueryKeys = {
  day: (date: string, userId?: string) => ['calendar', 'day', date, userId ?? 'all'] as const,
  week: (start: string, userId?: string) => ['calendar', 'week', start, userId ?? 'all'] as const,
  month: (month: number, year: number, userId?: string) => ['calendar', 'month', `${year}-${month}`, userId ?? 'all'] as const,
  collisions: (date: string, userId?: string) => ['calendar', 'collisions', date, userId ?? 'all'] as const,
}

export function useDayTasks(
  params: GetDayTasksRequest,
  options?: Omit<UseQueryOptions<DayTasksResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<DayTasksResponse | null>({
    queryKey: calendarQueryKeys.day(params.date, params.userId),
    queryFn: () => analyticsApi.getDayTasks(params),
    ...options,
  })
}

export function useWeekTasks(
  params: GetWeekTasksRequest,
  options?: Omit<UseQueryOptions<WeekTasksResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<WeekTasksResponse | null>({
    queryKey: calendarQueryKeys.week(params.start, params.userId),
    queryFn: () => analyticsApi.getWeekTasks(params),
    ...options,
  })
}

export function useMonthTasks(
  params: GetMonthTasksRequest,
  options?: Omit<UseQueryOptions<MonthTasksResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<MonthTasksResponse | null>({
    queryKey: calendarQueryKeys.month(params.month, params.year, params.userId),
    queryFn: () => analyticsApi.getMonthTasks(params),
    ...options,
  })
}

export function useDeadlineCollisions(
  params: GetCollisionsRequest,
  options?: Omit<UseQueryOptions<CollisionsResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<CollisionsResponse | null>({
    queryKey: calendarQueryKeys.collisions(params.date, params.userId),
    queryFn: () => analyticsApi.getDeadlineCollisions(params),
    ...options,
  })
}

