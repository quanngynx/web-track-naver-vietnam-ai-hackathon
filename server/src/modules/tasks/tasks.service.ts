import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { TaskDocument } from '../../common/schemas/task.schema';
import { Model, Types } from 'mongoose';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskResponseDto,
  TaskQueryDto,
  TaskListResponseDto,
} from './dto';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(@InjectModel('Task') private taskModel: Model<TaskDocument>) {}

  async create(createTaskDto: CreateTaskDto): Promise<TaskResponseDto> {
    this.logger.log('Creating new task...');
    const createdTask = new this.taskModel({
      ...createTaskDto,
      userId: new Types.ObjectId(createTaskDto.userId),
    });
    const savedTask = await createdTask.save();
    return this.mapToResponseDto(savedTask);
  }

  async findAll(query: TaskQueryDto): Promise<TaskListResponseDto> {
    this.logger.log('Finding tasks with filters and pagination...');

    const { page, limit, status, search, userId } = query;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter: Record<string, any> = {};

    if (userId) {
      filter.userId = new Types.ObjectId(userId);
    }

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    // Get total count for pagination
    const total = await this.taskModel.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    // Get tasks with pagination
    const tasks = await this.taskModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    return {
      tasks: tasks.map((task) => this.mapToResponseDto(task)),
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findOne(id: string): Promise<TaskResponseDto | null> {
    this.logger.log(`Finding task with id: ${id}`);
    const task = await this.taskModel.findById(id).exec();
    return task ? this.mapToResponseDto(task) : null;
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
  ): Promise<TaskResponseDto | null> {
    this.logger.log(`Updating task with id: ${id}`);
    const updatedTask = await this.taskModel
      .findByIdAndUpdate(id, updateTaskDto, { new: true })
      .exec();
    return updatedTask ? this.mapToResponseDto(updatedTask) : null;
  }

  async remove(id: string): Promise<TaskResponseDto | null> {
    this.logger.log(`Removing task with id: ${id}`);
    const deletedTask = await this.taskModel.findByIdAndDelete(id).exec();
    return deletedTask ? this.mapToResponseDto(deletedTask) : null;
  }

  async getStats(userId?: string): Promise<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
  }> {
    this.logger.log('Getting task statistics...');

    const filter = userId ? { userId: new Types.ObjectId(userId) } : {};

    const [total, pending, inProgress, completed] = await Promise.all([
      this.taskModel.countDocuments(filter),
      this.taskModel.countDocuments({ ...filter, status: 'pending' }),
      this.taskModel.countDocuments({ ...filter, status: 'in-progress' }),
      this.taskModel.countDocuments({ ...filter, status: 'completed' }),
    ]);

    return { total, pending, inProgress, completed };
  }

  private mapToResponseDto(task: TaskDocument): TaskResponseDto {
    return {
      _id: task._id,
      title: task.title,
      description: task.description,
      status: task.status,
      deadline: task.deadline.toISOString(),
      estimatedTime: task.estimatedTime,
      actualTime: task.actualTime,
      userId: task.userId.toString(),
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }
}
