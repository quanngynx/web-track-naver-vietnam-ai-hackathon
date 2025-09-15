import type { TaskModel } from "../../contracts/models/tasks";

export interface TaskListResponse {
    tasks: TaskModel[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}