import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { AnalyticsLogDocument } from '../../common/schemas/analytics-log.schema';
import { Model, Types } from 'mongoose';

export interface CreateAnalyticsLogDto {
  userId: string;
  taskId: string;
  completedAt: Date;
  estimatedTime: number;
  actualTime: number;
  productivityScore: number;
}

export interface AnalyticsLogResponseDto {
  _id: string;
  userId: string;
  taskId: string;
  completedAt: string;
  estimatedTime: number;
  actualTime: number;
  productivityScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductivityStatsDto {
  totalTasks: number;
  averageProductivityScore: number;
  totalEstimatedTime: number;
  totalActualTime: number;
  efficiencyRatio: number;
  completedTasksThisWeek: number;
  completedTasksThisMonth: number;
}

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    @InjectModel('AnalyticsLog')
    private analyticsLogModel: Model<AnalyticsLogDocument>,
  ) {}

  async createLog(
    createLogDto: CreateAnalyticsLogDto,
  ): Promise<AnalyticsLogResponseDto> {
    this.logger.log('Creating new analytics log...');
    const createdLog = new this.analyticsLogModel({
      ...createLogDto,
      userId: new Types.ObjectId(createLogDto.userId),
      taskId: new Types.ObjectId(createLogDto.taskId),
    });
    const savedLog = await createdLog.save();
    return this.mapToResponseDto(savedLog);
  }

  async getLogsByUser(
    userId: string,
    limit = 50,
  ): Promise<AnalyticsLogResponseDto[]> {
    this.logger.log(`Getting analytics logs for user: ${userId}`);
    const logs = await this.analyticsLogModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ completedAt: -1 })
      .limit(limit)
      .exec();
    return logs.map((log) => this.mapToResponseDto(log));
  }

  async getLogsByTask(taskId: string): Promise<AnalyticsLogResponseDto[]> {
    this.logger.log(`Getting analytics logs for task: ${taskId}`);
    const logs = await this.analyticsLogModel
      .find({ taskId: new Types.ObjectId(taskId) })
      .sort({ completedAt: -1 })
      .exec();
    return logs.map((log) => this.mapToResponseDto(log));
  }

  async getProductivityStats(userId: string): Promise<ProductivityStatsDto> {
    this.logger.log(`Getting productivity stats for user: ${userId}`);

    const userIdObj = new Types.ObjectId(userId);
    const logs = await this.analyticsLogModel
      .find({ userId: userIdObj })
      .exec();

    if (logs.length === 0) {
      return {
        totalTasks: 0,
        averageProductivityScore: 0,
        totalEstimatedTime: 0,
        totalActualTime: 0,
        efficiencyRatio: 0,
        completedTasksThisWeek: 0,
        completedTasksThisMonth: 0,
      };
    }

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const totalTasks = logs.length;
    const averageProductivityScore =
      logs.reduce((sum, log) => sum + log.productivityScore, 0) / totalTasks;
    const totalEstimatedTime = logs.reduce(
      (sum, log) => sum + log.estimatedTime,
      0,
    );
    const totalActualTime = logs.reduce((sum, log) => sum + log.actualTime, 0);
    const efficiencyRatio =
      totalEstimatedTime > 0 ? totalActualTime / totalEstimatedTime : 0;

    const completedTasksThisWeek = logs.filter(
      (log) => log.completedAt >= oneWeekAgo,
    ).length;

    const completedTasksThisMonth = logs.filter(
      (log) => log.completedAt >= oneMonthAgo,
    ).length;

    return {
      totalTasks,
      averageProductivityScore:
        Math.round(averageProductivityScore * 100) / 100,
      totalEstimatedTime,
      totalActualTime,
      efficiencyRatio: Math.round(efficiencyRatio * 100) / 100,
      completedTasksThisWeek,
      completedTasksThisMonth,
    };
  }

  async getTopProductiveTasks(
    userId: string,
    limit = 10,
  ): Promise<AnalyticsLogResponseDto[]> {
    this.logger.log(`Getting top productive tasks for user: ${userId}`);
    const logs = await this.analyticsLogModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ productivityScore: -1 })
      .limit(limit)
      .exec();
    return logs.map((log) => this.mapToResponseDto(log));
  }

  async getCompletionRate(userId?: string): Promise<{
    completionRate: number;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
  }> {
    this.logger.log(`Getting completion rate for user: ${userId || 'all'}`);

    const filter = userId ? { userId: new Types.ObjectId(userId) } : {};

    const [totalTasks, completedTasks, pendingTasks, inProgressTasks] =
      await Promise.all([
        this.analyticsLogModel.countDocuments(filter),
        this.analyticsLogModel.countDocuments({
          ...filter,
          status: 'completed',
        }),
        this.analyticsLogModel.countDocuments({ ...filter, status: 'pending' }),
        this.analyticsLogModel.countDocuments({
          ...filter,
          status: 'in-progress',
        }),
      ]);

    const completionRate =
      totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    return {
      completionRate: Math.round(completionRate * 100) / 100,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
    };
  }

  async getProductivityChart(
    range: 'week' | 'month',
    userId?: string,
  ): Promise<{
    range: string;
    data: Array<{
      period: string;
      completedTasks: number;
      averageProductivity: number;
      totalEstimatedTime: number;
      totalActualTime: number;
    }>;
  }> {
    this.logger.log(
      `Getting productivity chart for ${range} for user: ${userId || 'all'}`,
    );

    const now = new Date();
    const filter = userId ? { userId: new Types.ObjectId(userId) } : {};

    let startDate: Date;
    const periods: Array<{ start: Date; end: Date; label: string }> = [];

    if (range === 'week') {
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 7);

      for (let i = 0; i < 7; i++) {
        const dayStart = new Date(startDate);
        dayStart.setDate(dayStart.getDate() + i);
        const dayEnd = new Date(dayStart);
        dayEnd.setHours(23, 59, 59, 999);

        periods.push({
          start: dayStart,
          end: dayEnd,
          label: dayStart.toISOString().split('T')[0],
        });
      }
    } else {
      startDate = new Date(now);
      startDate.setMonth(startDate.getMonth() - 1);

      for (let i = 0; i < 4; i++) {
        const weekStart = new Date(startDate);
        weekStart.setDate(weekStart.getDate() + i * 7);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);

        periods.push({
          start: weekStart,
          end: weekEnd,
          label: `Week ${i + 1}`,
        });
      }
    }

    const data = await Promise.all(
      periods.map(async (period) => {
        const logs = await this.analyticsLogModel
          .find({
            ...filter,
            completedAt: {
              $gte: period.start,
              $lte: period.end,
            },
          })
          .exec();

        const completedTasks = logs.length;
        const averageProductivity =
          completedTasks > 0
            ? logs.reduce((sum, log) => sum + log.productivityScore, 0) /
              completedTasks
            : 0;
        const totalEstimatedTime = logs.reduce(
          (sum, log) => sum + log.estimatedTime,
          0,
        );
        const totalActualTime = logs.reduce(
          (sum, log) => sum + log.actualTime,
          0,
        );

        return {
          period: period.label,
          completedTasks,
          averageProductivity: Math.round(averageProductivity * 100) / 100,
          totalEstimatedTime,
          totalActualTime,
        };
      }),
    );

    return {
      range,
      data,
    };
  }

  async getTimeUsage(userId?: string): Promise<{
    totalEstimatedTime: number;
    totalActualTime: number;
    efficiencyRatio: number;
    timeDifference: number;
    averageEstimatedTime: number;
    averageActualTime: number;
    tasks: Array<{
      taskId: string;
      title: string;
      estimatedTime: number;
      actualTime: number;
      difference: number;
      efficiency: number;
    }>;
  }> {
    this.logger.log(`Getting time usage for user: ${userId || 'all'}`);

    const filter = userId ? { userId: new Types.ObjectId(userId) } : {};

    const logs = await this.analyticsLogModel.find(filter).exec();

    if (logs.length === 0) {
      return {
        totalEstimatedTime: 0,
        totalActualTime: 0,
        efficiencyRatio: 0,
        timeDifference: 0,
        averageEstimatedTime: 0,
        averageActualTime: 0,
        tasks: [],
      };
    }

    const totalEstimatedTime = logs.reduce(
      (sum, log) => sum + log.estimatedTime,
      0,
    );
    const totalActualTime = logs.reduce((sum, log) => sum + log.actualTime, 0);
    const efficiencyRatio =
      totalEstimatedTime > 0 ? totalActualTime / totalEstimatedTime : 0;
    const timeDifference = totalActualTime - totalEstimatedTime;
    const averageEstimatedTime = totalEstimatedTime / logs.length;
    const averageActualTime = totalActualTime / logs.length;

    // Get task details for detailed breakdown
    const tasks = logs.map((log) => {
      // Note: In a real implementation, you'd join with Task collection
      // For now, we'll use the data from the analytics log
      const efficiency =
        log.estimatedTime > 0 ? log.actualTime / log.estimatedTime : 0;

      return {
        taskId: log.taskId.toString(),
        title: `Task ${log.taskId.toString().slice(-6)}`, // Placeholder title
        estimatedTime: log.estimatedTime,
        actualTime: log.actualTime,
        difference: log.actualTime - log.estimatedTime,
        efficiency: Math.round(efficiency * 100) / 100,
      };
    });

    return {
      totalEstimatedTime,
      totalActualTime,
      efficiencyRatio: Math.round(efficiencyRatio * 100) / 100,
      timeDifference,
      averageEstimatedTime: Math.round(averageEstimatedTime * 100) / 100,
      averageActualTime: Math.round(averageActualTime * 100) / 100,
      tasks,
    };
  }

  private mapToResponseDto(log: AnalyticsLogDocument): AnalyticsLogResponseDto {
    return {
      _id: log._id,
      userId: log.userId.toString(),
      taskId: log.taskId.toString(),
      completedAt: log.completedAt.toISOString(),
      estimatedTime: log.estimatedTime,
      actualTime: log.actualTime,
      productivityScore: log.productivityScore,
      createdAt: log.createdAt.toISOString(),
      updatedAt: log.updatedAt.toISOString(),
    };
  }
}
