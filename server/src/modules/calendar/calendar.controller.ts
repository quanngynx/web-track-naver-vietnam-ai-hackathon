import {
  Controller,
  Get,
  Query,
  UsePipes,
  BadRequestException,
} from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { ZodValidationPipe } from '../../common/pipes';
import { z } from 'zod';

const DateQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  userId: z.string().min(1, 'User ID is required').optional(),
});

const WeekQuerySchema = z.object({
  start: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'),
  userId: z.string().min(1, 'User ID is required').optional(),
});

const MonthQuerySchema = z.object({
  month: z
    .string()
    .transform((val) => parseInt(val, 10))
    .refine((val) => val >= 1 && val <= 12, 'Month must be between 1 and 12'),
  year: z
    .string()
    .transform((val) => parseInt(val, 10))
    .refine(
      (val) => val >= 2020 && val <= 2030,
      'Year must be between 2020 and 2030',
    ),
  userId: z.string().min(1, 'User ID is required').optional(),
});

const CollisionQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  userId: z.string().min(1, 'User ID is required').optional(),
});

@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get('day')
  @UsePipes(new ZodValidationPipe(DateQuerySchema))
  async getDayTasks(@Query() query: z.infer<typeof DateQuerySchema>) {
    try {
      return await this.calendarService.getDayTasks(query.date, query.userId);
    } catch {
      throw new BadRequestException('Invalid date format or date range');
    }
  }

  @Get('week')
  @UsePipes(new ZodValidationPipe(WeekQuerySchema))
  async getWeekTasks(@Query() query: z.infer<typeof WeekQuerySchema>) {
    try {
      return await this.calendarService.getWeekTasks(query.start, query.userId);
    } catch {
      throw new BadRequestException('Invalid date format or date range');
    }
  }

  @Get('month')
  @UsePipes(new ZodValidationPipe(MonthQuerySchema))
  async getMonthTasks(@Query() query: z.infer<typeof MonthQuerySchema>) {
    try {
      return await this.calendarService.getMonthTasks(
        query.month,
        query.year,
        query.userId,
      );
    } catch {
      throw new BadRequestException('Invalid month or year format');
    }
  }

  @Get('collisions')
  @UsePipes(new ZodValidationPipe(CollisionQuerySchema))
  async getDeadlineCollisions(
    @Query() query: z.infer<typeof CollisionQuerySchema>,
  ) {
    try {
      return await this.calendarService.getDeadlineCollisions(
        query.date,
        query.userId,
      );
    } catch {
      throw new BadRequestException('Invalid date format or date range');
    }
  }
}
