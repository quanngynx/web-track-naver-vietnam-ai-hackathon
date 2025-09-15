import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  NotFoundException,
  UsePipes,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { ZodValidationPipe } from '../../common/pipes';
import type {
  CreateTaskDto,
  UpdateTaskDto,
  TaskResponseDto,
  TaskParamsDto,
  TaskQueryDto,
  TaskListResponseDto,
} from './dto';
import {
  CreateTaskSchema,
  UpdateTaskSchema,
  TaskParamsSchema,
  TaskQuerySchema,
} from './dto';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(CreateTaskSchema)) createTaskDto: CreateTaskDto,
  ): Promise<TaskResponseDto> {
    return await this.tasksService.create(createTaskDto);
  }

  @Get()
  async findAll(
    @Query(new ZodValidationPipe(TaskQuerySchema)) query: TaskQueryDto,
  ): Promise<TaskListResponseDto> {
    return await this.tasksService.findAll(query);
  }

  @Get('stats')
  async getStats(@Query('userId') userId?: string) {
    return await this.tasksService.getStats(userId);
  }

  @Get(':id')
  @UsePipes(new ZodValidationPipe(TaskParamsSchema))
  async findOne(@Param() params: TaskParamsDto): Promise<TaskResponseDto> {
    const task = await this.tasksService.findOne(params.id);
    if (!task) {
      throw new NotFoundException(`Task with ID ${params.id} not found`);
    }
    return task;
  }

  @Patch(':id')
  async update(
    @Param() params: TaskParamsDto,
    @Body(new ZodValidationPipe(UpdateTaskSchema)) updateTaskDto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    const task = await this.tasksService.update(params.id, updateTaskDto);
    if (!task) {
      throw new NotFoundException(`Task with ID ${params.id} not found`);
    }
    return task;
  }

  @Delete(':id')
  @UsePipes(new ZodValidationPipe(TaskParamsSchema))
  async remove(@Param() params: TaskParamsDto): Promise<TaskResponseDto> {
    const task = await this.tasksService.remove(params.id);
    if (!task) {
      throw new NotFoundException(`Task with ID ${params.id} not found`);
    }
    return task;
  }
}
