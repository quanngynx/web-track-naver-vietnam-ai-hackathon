import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { AnalyticsService } from './analytics.service';
import { Model } from 'mongoose';
import { AnalyticsLogDocument } from '../../common/schemas/analytics-log.schema';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let analyticsLogModel: Model<AnalyticsLogDocument>;

  const mockAnalyticsLogModel = {
    find: jest.fn(),
    countDocuments: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: getModelToken('AnalyticsLog'),
          useValue: mockAnalyticsLogModel,
        },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    analyticsLogModel = module.get<Model<AnalyticsLogDocument>>(
      getModelToken('AnalyticsLog'),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getCompletionRate', () => {
    it('should return completion rate for a user', async () => {
      mockAnalyticsLogModel.countDocuments
        .mockResolvedValueOnce(10) // totalTasks
        .mockResolvedValueOnce(7) // completedTasks
        .mockResolvedValueOnce(2) // pendingTasks
        .mockResolvedValueOnce(1); // inProgressTasks

      const result = await service.getCompletionRate('user1');

      expect(result.completionRate).toBe(70);
      expect(result.totalTasks).toBe(10);
      expect(result.completedTasks).toBe(7);
      expect(result.pendingTasks).toBe(2);
      expect(result.inProgressTasks).toBe(1);
    });

    it('should return zero completion rate when no tasks', async () => {
      mockAnalyticsLogModel.countDocuments
        .mockResolvedValueOnce(0) // totalTasks
        .mockResolvedValueOnce(0) // completedTasks
        .mockResolvedValueOnce(0) // pendingTasks
        .mockResolvedValueOnce(0); // inProgressTasks

      const result = await service.getCompletionRate('user1');

      expect(result.completionRate).toBe(0);
      expect(result.totalTasks).toBe(0);
    });
  });

  describe('getProductivityChart', () => {
    it('should return productivity chart for week range', async () => {
      const mockLogs = [
        {
          _id: 'log1',
          userId: 'user1',
          taskId: 'task1',
          completedAt: new Date('2024-12-20T10:00:00.000Z'),
          estimatedTime: 60,
          actualTime: 50,
          productivityScore: 85,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockAnalyticsLogModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockLogs),
      });

      const result = await service.getProductivityChart('week', 'user1');

      expect(result.range).toBe('week');
      expect(result.data).toHaveLength(7);
      expect(result.data[0].completedTasks).toBe(1);
      expect(result.data[0].averageProductivity).toBe(85);
    });

    it('should return productivity chart for month range', async () => {
      const mockLogs = [
        {
          _id: 'log1',
          userId: 'user1',
          taskId: 'task1',
          completedAt: new Date('2024-12-15T10:00:00.000Z'),
          estimatedTime: 60,
          actualTime: 50,
          productivityScore: 85,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockAnalyticsLogModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockLogs),
      });

      const result = await service.getProductivityChart('month', 'user1');

      expect(result.range).toBe('month');
      expect(result.data).toHaveLength(4);
    });
  });

  describe('getTimeUsage', () => {
    it('should return time usage statistics', async () => {
      const mockLogs = [
        {
          _id: 'log1',
          userId: 'user1',
          taskId: 'task1',
          completedAt: new Date('2024-12-20T10:00:00.000Z'),
          estimatedTime: 60,
          actualTime: 50,
          productivityScore: 85,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          _id: 'log2',
          userId: 'user1',
          taskId: 'task2',
          completedAt: new Date('2024-12-20T15:00:00.000Z'),
          estimatedTime: 120,
          actualTime: 100,
          productivityScore: 90,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockAnalyticsLogModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockLogs),
      });

      const result = await service.getTimeUsage('user1');

      expect(result.totalEstimatedTime).toBe(180);
      expect(result.totalActualTime).toBe(150);
      expect(result.efficiencyRatio).toBe(0.83);
      expect(result.timeDifference).toBe(-30);
      expect(result.tasks).toHaveLength(2);
    });

    it('should return zero values when no logs found', async () => {
      mockAnalyticsLogModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      const result = await service.getTimeUsage('user1');

      expect(result.totalEstimatedTime).toBe(0);
      expect(result.totalActualTime).toBe(0);
      expect(result.efficiencyRatio).toBe(0);
      expect(result.tasks).toHaveLength(0);
    });
  });

  describe('createLog', () => {
    it('should create a new analytics log', async () => {
      const createLogDto = {
        userId: 'user1',
        taskId: 'task1',
        completedAt: new Date('2024-12-20T10:00:00.000Z'),
        estimatedTime: 60,
        actualTime: 50,
        productivityScore: 85,
      };

      const mockSavedLog = {
        _id: 'log1',
        userId: 'user1',
        taskId: 'task1',
        completedAt: new Date('2024-12-20T10:00:00.000Z'),
        estimatedTime: 60,
        actualTime: 50,
        productivityScore: 85,
        createdAt: new Date(),
        updatedAt: new Date(),
        save: jest.fn().mockResolvedValue(this),
      };

      const mockModel = jest.fn().mockImplementation(() => mockSavedLog);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (mockAnalyticsLogModel as any).mockImplementation = mockModel;

      const result = await service.createLog(createLogDto);

      expect(result._id).toBe('log1');
      expect(result.userId).toBe('user1');
      expect(result.taskId).toBe('task1');
      expect(result.estimatedTime).toBe(60);
      expect(result.actualTime).toBe(50);
      expect(result.productivityScore).toBe(85);
    });
  });
});
