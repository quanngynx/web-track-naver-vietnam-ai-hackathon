export interface GetTasksRequest {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
}