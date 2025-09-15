import { useQuery, useMutation, useQueryClient, type UseQueryOptions, type UseMutationOptions } from '@tanstack/react-query'
import { analyticsApi } from '../api'
import type {
  CreateAnalyticsLogRequest,
  GetUserLogsRequest,
  GetTaskLogsRequest,
  GetUserStatsRequest,
  GetTopTasksRequest,
} from '../../../../types/requests/analytics'
import type {
  CreateAnalyticsLogResponse,
  UserLogsResponse,
  TaskLogsResponse,
  UserStatsResponse,
  TopTasksResponse,
} from '../../../../types/responses/analytics'

export const logsQueryKeys = {
  userLogs: (userId: string, limit?: number) => ['analytics', 'logs', 'user', userId, limit ?? 'default'] as const,
  taskLogs: (taskId: string) => ['analytics', 'logs', 'task', taskId] as const,
  userStats: (userId: string) => ['analytics', 'user', 'stats', userId] as const,
  topTasks: (userId: string, limit?: number) => ['analytics', 'user', 'top-tasks', userId, limit ?? 'default'] as const,
}

export function useCreateAnalyticsLog(
  options?: UseMutationOptions<CreateAnalyticsLogResponse | null, unknown, CreateAnalyticsLogRequest>
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateAnalyticsLogRequest) => analyticsApi.createAnalyticsLog(data),
    onSuccess: (_data, variables) => {
      if (variables.userId) {
        qc.invalidateQueries({ queryKey: logsQueryKeys.userLogs(variables.userId) })
        qc.invalidateQueries({ queryKey: logsQueryKeys.userStats(variables.userId) })
        qc.invalidateQueries({ queryKey: logsQueryKeys.topTasks(variables.userId) })
      }
    },
    ...options,
  })
}

export function useUserLogs(
  params: GetUserLogsRequest,
  options?: Omit<UseQueryOptions<UserLogsResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<UserLogsResponse | null>({
    queryKey: logsQueryKeys.userLogs(params.userId, params.limit),
    queryFn: () => analyticsApi.getUserLogs(params),
    ...options,
  })
}

export function useTaskLogs(
  params: GetTaskLogsRequest,
  options?: Omit<UseQueryOptions<TaskLogsResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<TaskLogsResponse | null>({
    queryKey: logsQueryKeys.taskLogs(params.taskId),
    queryFn: () => analyticsApi.getTaskLogs(params),
    ...options,
  })
}

export function useUserStats(
  params: GetUserStatsRequest,
  options?: Omit<UseQueryOptions<UserStatsResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<UserStatsResponse | null>({
    queryKey: logsQueryKeys.userStats(params.userId),
    queryFn: () => analyticsApi.getUserStats(params),
    ...options,
  })
}

export function useTopTasks(
  params: GetTopTasksRequest,
  options?: Omit<UseQueryOptions<TopTasksResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<TopTasksResponse | null>({
    queryKey: logsQueryKeys.topTasks(params.userId, params.limit),
    queryFn: () => analyticsApi.getTopProductiveTasks(params),
    ...options,
  })
}

