import { useQuery, useMutation, useQueryClient, type UseMutationOptions, type UseQueryOptions } from '@tanstack/react-query'
import { analyticsApi } from '../api'
import type { DayTasksResponse, WeekTasksResponse, MonthTasksResponse, CollisionsResponse, ProductivityResponse, CreateAnalyticsLogResponse } from '../../../../types/responses/analytics'

export const convenienceKeys = {
  todayTasks: (userId?: string) => ['calendar', 'today', userId ?? 'all'] as const,
  currentWeekTasks: (userId?: string) => ['calendar', 'current-week', userId ?? 'all'] as const,
  currentMonthTasks: (userId?: string) => ['calendar', 'current-month', userId ?? 'all'] as const,
  todayCollisions: (userId?: string) => ['calendar', 'collisions', 'today', userId ?? 'all'] as const,
  weeklyProductivity: (userId?: string) => ['analytics', 'productivity', 'week', userId ?? 'all'] as const,
  monthlyProductivity: (userId?: string) => ['analytics', 'productivity', 'month', userId ?? 'all'] as const,
}

export function useTodayTasks(
  userId?: string,
  options?: Omit<UseQueryOptions<DayTasksResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<DayTasksResponse | null>({
    queryKey: convenienceKeys.todayTasks(userId),
    queryFn: () => analyticsApi.getTodayTasks(userId),
    ...options,
  })
}

export function useCurrentWeekTasks(
  userId?: string,
  options?: Omit<UseQueryOptions<WeekTasksResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<WeekTasksResponse | null>({
    queryKey: convenienceKeys.currentWeekTasks(userId),
    queryFn: () => analyticsApi.getCurrentWeekTasks(userId),
    ...options,
  })
}

export function useCurrentMonthTasks(
  userId?: string,
  options?: Omit<UseQueryOptions<MonthTasksResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<MonthTasksResponse | null>({
    queryKey: convenienceKeys.currentMonthTasks(userId),
    queryFn: () => analyticsApi.getCurrentMonthTasks(userId),
    ...options,
  })
}

export function useTodayCollisions(
  userId?: string,
  options?: Omit<UseQueryOptions<CollisionsResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<CollisionsResponse | null>({
    queryKey: convenienceKeys.todayCollisions(userId),
    queryFn: () => analyticsApi.getTodayCollisions(userId),
    ...options,
  })
}

export function useWeeklyProductivity(
  userId?: string,
  options?: Omit<UseQueryOptions<ProductivityResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ProductivityResponse | null>({
    queryKey: convenienceKeys.weeklyProductivity(userId),
    queryFn: () => analyticsApi.getWeeklyProductivity(userId),
    ...options,
  })
}

export function useMonthlyProductivity(
  userId?: string,
  options?: Omit<UseQueryOptions<ProductivityResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ProductivityResponse | null>({
    queryKey: convenienceKeys.monthlyProductivity(userId),
    queryFn: () => analyticsApi.getMonthlyProductivity(userId),
    ...options,
  })
}

type LogArgs = {
  taskId: string
  userId: string
  estimatedTime: number
  actualTime: number
  productivityScore: number
}

export function useLogTaskCompletion(
  options?: UseMutationOptions<CreateAnalyticsLogResponse | null, unknown, LogArgs>
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (args: LogArgs) => analyticsApi.logTaskCompletion(
      args.taskId,
      args.userId,
      args.estimatedTime,
      args.actualTime,
      args.productivityScore
    ),
    onSuccess: (_data, variables) => {
      if (variables.userId) {
        qc.invalidateQueries({ queryKey: convenienceKeys.weeklyProductivity(variables.userId) })
        qc.invalidateQueries({ queryKey: convenienceKeys.monthlyProductivity(variables.userId) })
      }
    },
    ...options,
  })
}


