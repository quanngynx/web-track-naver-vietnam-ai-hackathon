import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { TaskDocument } from '../../common/schemas/task.schema';
import { Model, Types } from 'mongoose';

export interface CalendarDayResponse {
  date: string;
  tasks: TaskCalendarItem[];
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
}

export interface CalendarWeekResponse {
  startDate: string;
  endDate: string;
  days: CalendarDayResponse[];
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
}

export interface CalendarMonthResponse {
  month: number;
  year: number;
  weeks: CalendarWeekResponse[];
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
}

export interface TaskCalendarItem {
  _id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in-progress' | 'completed';
  deadline: string;
  estimatedTime?: number;
  actualTime?: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeadlineCollision {
  date: string;
  tasks: TaskCalendarItem[];
  collisionCount: number;
  totalEstimatedTime: number;
}

@Injectable()
export class CalendarService {
  private readonly logger = new Logger(CalendarService.name);

  constructor(@InjectModel('Task') private taskModel: Model<TaskDocument>) {}

  async getDayTasks(
    date: string,
    userId?: string,
  ): Promise<CalendarDayResponse> {
    this.logger.log(`Getting tasks for day: ${date}`);

    const startOfDay = new Date(date + 'T00:00:00.000Z');
    const endOfDay = new Date(date + 'T23:59:59.999Z');

    const filter: Record<string, any> = {
      deadline: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    };

    if (userId) {
      filter.userId = new Types.ObjectId(userId);
    }

    const tasks = await this.taskModel
      .find(filter)
      .sort({ deadline: 1 })
      .exec();

    const taskItems = tasks.map((task) => this.mapToCalendarItem(task));

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(
      (task) => task.status === 'completed',
    ).length;
    const pendingTasks = tasks.filter(
      (task) => task.status === 'pending',
    ).length;
    const inProgressTasks = tasks.filter(
      (task) => task.status === 'in-progress',
    ).length;

    return {
      date,
      tasks: taskItems,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
    };
  }

  async getWeekTasks(
    startDate: string,
    userId?: string,
  ): Promise<CalendarWeekResponse> {
    this.logger.log(`Getting tasks for week starting: ${startDate}`);

    const startOfWeek = new Date(startDate + 'T00:00:00.000Z');
    const endOfWeek = new Date(startDate);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const filter: Record<string, any> = {
      deadline: {
        $gte: startOfWeek,
        $lte: endOfWeek,
      },
    };

    if (userId) {
      filter.userId = new Types.ObjectId(userId);
    }

    const tasks = await this.taskModel
      .find(filter)
      .sort({ deadline: 1 })
      .exec();

    // Group tasks by day
    const tasksByDay = new Map<string, TaskDocument[]>();
    tasks.forEach((task) => {
      const taskDate = task.deadline.toISOString().split('T')[0];
      if (!tasksByDay.has(taskDate)) {
        tasksByDay.set(taskDate, []);
      }
      tasksByDay.get(taskDate)!.push(task);
    });

    // Create day responses for each day of the week
    const days: CalendarDayResponse[] = [];
    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startOfWeek);
      currentDate.setDate(currentDate.getDate() + i);
      const dateStr = currentDate.toISOString().split('T')[0];

      const dayTasks = tasksByDay.get(dateStr) || [];
      const taskItems = dayTasks.map((task) => this.mapToCalendarItem(task));

      const totalTasks = dayTasks.length;
      const completedTasks = dayTasks.filter(
        (task) => task.status === 'completed',
      ).length;
      const pendingTasks = dayTasks.filter(
        (task) => task.status === 'pending',
      ).length;
      const inProgressTasks = dayTasks.filter(
        (task) => task.status === 'in-progress',
      ).length;

      days.push({
        date: dateStr,
        tasks: taskItems,
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
      });
    }

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(
      (task) => task.status === 'completed',
    ).length;
    const pendingTasks = tasks.filter(
      (task) => task.status === 'pending',
    ).length;
    const inProgressTasks = tasks.filter(
      (task) => task.status === 'in-progress',
    ).length;

    return {
      startDate,
      endDate: endOfWeek.toISOString().split('T')[0],
      days,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
    };
  }

  async getMonthTasks(
    month: number,
    year: number,
    userId?: string,
  ): Promise<CalendarMonthResponse> {
    this.logger.log(`Getting tasks for month: ${month}/${year}`);

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const filter: Record<string, any> = {
      deadline: {
        $gte: startOfMonth,
        $lte: endOfMonth,
      },
    };

    if (userId) {
      filter.userId = new Types.ObjectId(userId);
    }

    const tasks = await this.taskModel
      .find(filter)
      .sort({ deadline: 1 })
      .exec();

    // Group tasks by week
    const weeks: CalendarWeekResponse[] = [];
    const currentDate = new Date(startOfMonth);

    // Find the start of the first week (Monday)
    const dayOfWeek = currentDate.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    currentDate.setDate(currentDate.getDate() - daysToMonday);

    while (currentDate <= endOfMonth) {
      const weekStart = currentDate.toISOString().split('T')[0];
      const weekEnd = new Date(currentDate);
      weekEnd.setDate(weekEnd.getDate() + 6);

      const weekTasks = tasks.filter((task) => {
        const taskDate = task.deadline.toISOString().split('T')[0];
        return (
          taskDate >= weekStart &&
          taskDate <= weekEnd.toISOString().split('T')[0]
        );
      });

      if (weekTasks.length > 0 || currentDate.getMonth() === month - 1) {
        const weekResponse = await this.getWeekTasks(weekStart, userId);
        weeks.push(weekResponse);
      }

      currentDate.setDate(currentDate.getDate() + 7);
    }

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(
      (task) => task.status === 'completed',
    ).length;
    const pendingTasks = tasks.filter(
      (task) => task.status === 'pending',
    ).length;
    const inProgressTasks = tasks.filter(
      (task) => task.status === 'in-progress',
    ).length;

    return {
      month,
      year,
      weeks,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
    };
  }

  async getDeadlineCollisions(
    date: string,
    userId?: string,
  ): Promise<DeadlineCollision> {
    this.logger.log(`Checking deadline collisions for: ${date}`);

    const dayTasks = await this.getDayTasks(date, userId);

    // Calculate total estimated time
    const totalEstimatedTime = dayTasks.tasks.reduce(
      (sum, task) => sum + (task.estimatedTime || 0),
      0,
    );

    return {
      date,
      tasks: dayTasks.tasks,
      collisionCount: dayTasks.totalTasks,
      totalEstimatedTime,
    };
  }

  private mapToCalendarItem(task: TaskDocument): TaskCalendarItem {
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
