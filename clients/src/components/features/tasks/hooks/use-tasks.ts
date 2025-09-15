import { taskApi } from '../api'
import { 
    useQuery, 
    useMutation, 
    useQueryClient, 
    type UseQueryOptions, 
    type UseMutationOptions 
} from '@tanstack/react-query'
import type { 
    GetTasksRequest, 
    CreateTaskRequest, 
    UpdateTaskRequest 
} from '../../../../types/requests/tasks'
import type { 
    TaskListResponse, 
    TaskResponse, 
    TaskStatsResponse, 
    DeleteTaskResponse 
} from '../../../../types/responses/tasks'

export const taskQueryKeys = {
  all: ['tasks'] as const,
  list: (params?: GetTasksRequest) => ['tasks', 'list', params ?? {}] as const,
  detail: (taskId: string) => ['tasks', 'detail', taskId] as const,
  stats: (userId?: string) => ['tasks', 'stats', userId ?? 'all'] as const,
}

export function useTasks(
  params: GetTasksRequest = {},
  options?: Omit<UseQueryOptions<TaskListResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<TaskListResponse | null>({
    queryKey: taskQueryKeys.list(params),
    queryFn: () => taskApi.getTasks(params),
    ...options,
  })
}

export function useTask(
  taskId: string,
  options?: Omit<UseQueryOptions<TaskResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<TaskResponse | null>({
    queryKey: taskQueryKeys.detail(taskId),
    queryFn: () => taskApi.getTaskById(taskId),
    enabled: !!taskId,
    ...options,
  })
}

export function useTaskStats(
  userId?: string,
  options?: Omit<UseQueryOptions<TaskStatsResponse | null>, 'queryKey' | 'queryFn'>
) {
  return useQuery<TaskStatsResponse | null>({
    queryKey: taskQueryKeys.stats(userId),
    queryFn: () => taskApi.getTaskStats(userId),
    ...options,
  })
}

export function useCreateTask(
  options?: UseMutationOptions<TaskResponse | null, unknown, CreateTaskRequest>
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTaskRequest) => taskApi.createTask(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: taskQueryKeys.all })
    },
    ...options,
  })
}

export function useUpdateTask(
  options?: UseMutationOptions<TaskResponse | null, unknown, { taskId: string; data: UpdateTaskRequest }>
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: UpdateTaskRequest }) => taskApi.updateTask(taskId, data),
    onSuccess: (_res, variables) => {
      qc.invalidateQueries({ queryKey: taskQueryKeys.detail(variables.taskId) })
      qc.invalidateQueries({ queryKey: taskQueryKeys.all })
    },
    ...options,
  })
}

export function useDeleteTask(
  options?: UseMutationOptions<DeleteTaskResponse | null, unknown, { taskId: string }>
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ taskId }: { taskId: string }) => taskApi.deleteTask(taskId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: taskQueryKeys.all })
    },
    ...options,
  })
}

export function useUpdateTaskStatus(
  options?: UseMutationOptions<TaskResponse | null, unknown, { taskId: string; status: 'pending' | 'in-progress' | 'completed' | 'cancelled' }>
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ taskId, status }) => taskApi.updateTaskStatus(taskId, status),
    onSuccess: (_res, variables) => {
      qc.invalidateQueries({ queryKey: taskQueryKeys.detail(variables.taskId) })
      qc.invalidateQueries({ queryKey: taskQueryKeys.all })
      qc.invalidateQueries({ queryKey: taskQueryKeys.stats() })
    },
    ...options,
  })
}

export function useCompleteTask(
  options?: UseMutationOptions<TaskResponse | null, unknown, { taskId: string; actualTime?: number }>
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ taskId, actualTime }) => taskApi.completeTask(taskId, actualTime),
    onSuccess: (_res, variables) => {
      qc.invalidateQueries({ queryKey: taskQueryKeys.detail(variables.taskId) })
      qc.invalidateQueries({ queryKey: taskQueryKeys.all })
      qc.invalidateQueries({ queryKey: taskQueryKeys.stats() })
    },
    ...options,
  })
}


