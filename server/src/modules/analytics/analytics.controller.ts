import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UsePipes,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { ZodValidationPipe } from '../../common/pipes';
import { z } from 'zod';

const CreateAnalyticsLogSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  taskId: z.string().min(1, 'Task ID is required'),
  completedAt: z
    .string()
    .datetime()
    .transform((str) => new Date(str)),
  estimatedTime: z.number().int().min(0, 'Estimated time must be non-negative'),
  actualTime: z.number().int().min(0, 'Actual time must be non-negative'),
  productivityScore: z
    .number()
    .min(0, 'Productivity score must be non-negative')
    .max(100, 'Productivity score must not exceed 100'),
});

const UserParamsSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

const TaskParamsSchema = z.object({
  taskId: z.string().min(1, 'Task ID is required'),
});

export const QuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 50))
    .refine((val) => val > 0 && val <= 100, 'Limit must be between 1 and 100'),
});

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('logs')
  @UsePipes(new ZodValidationPipe(CreateAnalyticsLogSchema))
  async createLog(
    @Body() createLogDto: z.infer<typeof CreateAnalyticsLogSchema>,
  ) {
    return await this.analyticsService.createLog(createLogDto);
  }

  @Get('users/:userId/logs')
  @UsePipes(new ZodValidationPipe(UserParamsSchema))
  async getLogsByUser(
    @Param() params: z.infer<typeof UserParamsSchema>,
    @Query() query: z.infer<typeof QuerySchema>,
  ) {
    return await this.analyticsService.getLogsByUser(
      params.userId,
      query.limit,
    );
  }

  @Get('tasks/:taskId/logs')
  @UsePipes(new ZodValidationPipe(TaskParamsSchema))
  async getLogsByTask(@Param() params: z.infer<typeof TaskParamsSchema>) {
    return await this.analyticsService.getLogsByTask(params.taskId);
  }

  @Get('users/:userId/stats')
  @UsePipes(new ZodValidationPipe(UserParamsSchema))
  async getProductivityStats(
    @Param() params: z.infer<typeof UserParamsSchema>,
  ) {
    return await this.analyticsService.getProductivityStats(params.userId);
  }

  @Get('users/:userId/top-tasks')
  @UsePipes(new ZodValidationPipe(UserParamsSchema))
  async getTopProductiveTasks(
    @Param() params: z.infer<typeof UserParamsSchema>,
    @Query() query: z.infer<typeof QuerySchema>,
  ) {
    return await this.analyticsService.getTopProductiveTasks(
      params.userId,
      query.limit,
    );
  }

  @Get('completion-rate')
  async getCompletionRate(@Query('userId') userId?: string) {
    return await this.analyticsService.getCompletionRate(userId);
  }

  @Get('productivity')
  async getProductivityChart(
    @Query('range') range: 'week' | 'month' = 'week',
    @Query('userId') userId?: string,
  ) {
    return await this.analyticsService.getProductivityChart(range, userId);
  }

  @Get('time-usage')
  async getTimeUsage(@Query('userId') userId?: string) {
    return await this.analyticsService.getTimeUsage(userId);
  }
}
