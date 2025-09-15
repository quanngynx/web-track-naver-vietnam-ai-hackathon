import { getModelToken } from '@nestjs/mongoose';
import { Types, Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../modules/app.module';
import { UserDocument } from '../common/schemas/user.schema';
import { TaskDocument } from '../common/schemas/task.schema';
import { SubTaskDocument } from '../common/schemas/subtask.schema';
import { AnalyticsLogDocument } from '../common/schemas/analytics-log.schema';

interface SeedData {
  users: Array<{
    name: string;
    email: string;
    passwordHash: string;
  }>;
  tasks: Array<{
    title: string;
    description: string;
    deadline: Date;
    estimatedTime: number;
    actualTime: number;
    status: 'pending' | 'in-progress' | 'completed';
    userId: string;
  }>;
  subtasks: Array<{
    title: string;
    status: 'pending' | 'completed';
    parentTaskId: string;
  }>;
  analyticsLogs: Array<{
    userId: string;
    taskId: string;
    completedAt: Date;
    estimatedTime: number;
    actualTime: number;
    productivityScore: number;
  }>;
}

async function createSeedData(): Promise<SeedData> {
  // Create sample users
  const users = [
    {
      name: 'John Doe',
      email: 'john.doe@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
    },
    {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
    },
    {
      name: 'Mike Johnson',
      email: 'mike.johnson@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
    },
    {
      name: 'Sarah Wilson',
      email: 'sarah.wilson@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
    },
    {
      name: 'David Brown',
      email: 'david.brown@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
    },
  ];

  // Create sample tasks
  const tasks = [
    // John Doe's tasks
    {
      title: 'Complete project documentation',
      description: 'Write comprehensive documentation for the new feature',
      deadline: new Date('2024-12-20T15:30:00.000Z'),
      estimatedTime: 120,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Code review for authentication module',
      description: 'Review and approve the authentication implementation',
      deadline: new Date('2024-12-18T10:00:00.000Z'),
      estimatedTime: 60,
      actualTime: 55,
      status: 'completed' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Setup development environment',
      description:
        'Configure local development environment for new team members',
      deadline: new Date('2024-12-22T09:00:00.000Z'),
      estimatedTime: 90,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Database optimization',
      description: 'Optimize database queries and add necessary indexes',
      deadline: new Date('2024-12-25T17:00:00.000Z'),
      estimatedTime: 180,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },

    // Jane Smith's tasks
    {
      title: 'Design user interface mockups',
      description: 'Create mockups for the new dashboard interface',
      deadline: new Date('2024-12-19T14:00:00.000Z'),
      estimatedTime: 150,
      actualTime: 140,
      status: 'completed' as const,
      userId: 'user2',
    },
    {
      title: 'User testing session',
      description: 'Conduct user testing for the new features',
      deadline: new Date('2024-12-21T11:00:00.000Z'),
      estimatedTime: 120,
      actualTime: 0,
      status: 'pending' as const,
      userId: 'user2',
    },
    {
      title: 'Update design system',
      description: 'Update the design system with new components',
      deadline: new Date('2024-12-23T16:00:00.000Z'),
      estimatedTime: 200,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: 'user2',
    },

    // Mike Johnson's tasks
    {
      title: 'Implement API endpoints',
      description: 'Create REST API endpoints for user management',
      deadline: new Date('2024-12-17T12:00:00.000Z'),
      estimatedTime: 240,
      actualTime: 220,
      status: 'completed' as const,
      userId: 'user3',
    },
    {
      title: 'Write unit tests',
      description: 'Write comprehensive unit tests for all modules',
      deadline: new Date('2024-12-24T18:00:00.000Z'),
      estimatedTime: 300,
      actualTime: 0,
      status: 'pending' as const,
      userId: 'user3',
    },
    {
      title: 'Performance testing',
      description: 'Conduct performance testing on the application',
      deadline: new Date('2024-12-26T10:00:00.000Z'),
      estimatedTime: 180,
      actualTime: 0,
      status: 'pending' as const,
      userId: 'user3',
    },

    // Sarah Wilson's tasks
    {
      title: 'Content strategy planning',
      description: 'Plan content strategy for the marketing campaign',
      deadline: new Date('2024-12-18T13:00:00.000Z'),
      estimatedTime: 90,
      actualTime: 85,
      status: 'completed' as const,
      userId: 'user4',
    },
    {
      title: 'Social media campaign',
      description: 'Launch social media campaign for product launch',
      deadline: new Date('2024-12-27T15:00:00.000Z'),
      estimatedTime: 120,
      actualTime: 0,
      status: 'pending' as const,
      userId: 'user4',
    },

    // David Brown's tasks
    {
      title: 'Security audit',
      description: 'Conduct comprehensive security audit of the application',
      deadline: new Date('2024-12-20T09:00:00.000Z'),
      estimatedTime: 240,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: 'user5',
    },
    {
      title: 'Deploy to production',
      description: 'Deploy the latest version to production environment',
      deadline: new Date('2024-12-28T20:00:00.000Z'),
      estimatedTime: 60,
      actualTime: 0,
      status: 'pending' as const,
      userId: 'user5',
    },
  ];

  // Create sample subtasks
  const subtasks = [
    // Subtasks for "Complete project documentation"
    {
      title: 'Write API documentation',
      status: 'pending' as const,
      parentTaskId: 'task1',
    },
    {
      title: 'Create user guide',
      status: 'pending' as const,
      parentTaskId: 'task1',
    },
    {
      title: 'Document database schema',
      status: 'completed' as const,
      parentTaskId: 'task1',
    },

    // Subtasks for "Setup development environment"
    {
      title: 'Install required software',
      status: 'completed' as const,
      parentTaskId: 'task3',
    },
    {
      title: 'Configure database connection',
      status: 'pending' as const,
      parentTaskId: 'task3',
    },
    {
      title: 'Setup version control',
      status: 'pending' as const,
      parentTaskId: 'task3',
    },

    // Subtasks for "Design user interface mockups"
    {
      title: 'Create wireframes',
      status: 'completed' as const,
      parentTaskId: 'task5',
    },
    {
      title: 'Design color scheme',
      status: 'completed' as const,
      parentTaskId: 'task5',
    },
    {
      title: 'Create responsive layouts',
      status: 'completed' as const,
      parentTaskId: 'task5',
    },

    // Subtasks for "Implement API endpoints"
    {
      title: 'Create user CRUD endpoints',
      status: 'completed' as const,
      parentTaskId: 'task8',
    },
    {
      title: 'Add authentication middleware',
      status: 'completed' as const,
      parentTaskId: 'task8',
    },
    {
      title: 'Implement validation',
      status: 'completed' as const,
      parentTaskId: 'task8',
    },

    // Subtasks for "Write unit tests"
    {
      title: 'Test user service',
      status: 'pending' as const,
      parentTaskId: 'task9',
    },
    {
      title: 'Test task service',
      status: 'pending' as const,
      parentTaskId: 'task9',
    },
    {
      title: 'Test analytics service',
      status: 'pending' as const,
      parentTaskId: 'task9',
    },
  ];

  // Create sample analytics logs
  const analyticsLogs = [
    // Analytics for completed tasks
    {
      userId: '68c7f7698553a96d29fa8048',
      taskId: 'task2',
      completedAt: new Date('2024-12-18T10:55:00.000Z'),
      estimatedTime: 60,
      actualTime: 55,
      productivityScore: 92,
    },
    {
      userId: 'user2',
      taskId: 'task5',
      completedAt: new Date('2024-12-19T14:20:00.000Z'),
      estimatedTime: 150,
      actualTime: 140,
      productivityScore: 93,
    },
    {
      userId: 'user3',
      taskId: 'task8',
      completedAt: new Date('2024-12-17T12:40:00.000Z'),
      estimatedTime: 240,
      actualTime: 220,
      productivityScore: 92,
    },
    {
      userId: 'user4',
      taskId: 'task11',
      completedAt: new Date('2024-12-18T13:25:00.000Z'),
      estimatedTime: 90,
      actualTime: 85,
      productivityScore: 94,
    },
  ];

  return {
    users,
    tasks,
    subtasks,
    analyticsLogs,
  };
}

async function seedDatabase() {
  console.log('🌱 Starting database seeding...');

  try {
    // Create NestJS application context
    const app = await NestFactory.createApplicationContext(AppModule);

    // Get model references
    const userModel = app.get<Model<UserDocument>>(getModelToken('User'));
    const taskModel = app.get<Model<TaskDocument>>(getModelToken('Task'));
    const subtaskModel = app.get<Model<SubTaskDocument>>(
      getModelToken('SubTask'),
    );
    const analyticsLogModel = app.get<Model<AnalyticsLogDocument>>(
      getModelToken('AnalyticsLog'),
    );

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await Promise.all([
      userModel.deleteMany({}),
      taskModel.deleteMany({}),
      subtaskModel.deleteMany({}),
      analyticsLogModel.deleteMany({}),
    ]);

    // Create seed data
    const seedData = await createSeedData();

    // Insert users
    console.log('👥 Creating users...');
    const createdUsers = await userModel.insertMany(seedData.users);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Create user ID mapping
    const userIdMap = new Map<string, string>();
    createdUsers.forEach((user, index) => {
      userIdMap.set(`user${index + 1}`, user._id.toString());
    });

    // Insert tasks with mapped user IDs
    console.log('📋 Creating tasks...');
    const tasksWithUserIds = seedData.tasks.map((task) => ({
      ...task,
      userId: new Types.ObjectId(userIdMap.get(task.userId)!),
    }));
    const createdTasks = await taskModel.insertMany(tasksWithUserIds);
    console.log(`✅ Created ${createdTasks.length} tasks`);

    // Create task ID mapping
    const taskIdMap = new Map<string, string>();
    createdTasks.forEach((task, index) => {
      taskIdMap.set(`task${index + 1}`, task._id.toString());
    });

    // Insert subtasks with mapped task IDs
    console.log('📝 Creating subtasks...');
    const subtasksWithTaskIds = seedData.subtasks.map((subtask) => ({
      ...subtask,
      parentTaskId: new Types.ObjectId(taskIdMap.get(subtask.parentTaskId)!),
    }));
    const createdSubtasks = await subtaskModel.insertMany(subtasksWithTaskIds);
    console.log(`✅ Created ${createdSubtasks.length} subtasks`);

    // Insert analytics logs with mapped IDs
    console.log('📊 Creating analytics logs...');
    const analyticsLogsWithIds = seedData.analyticsLogs.map((log) => ({
      ...log,
      userId: new Types.ObjectId(userIdMap.get(log.userId)!),
      taskId: new Types.ObjectId(taskIdMap.get(log.taskId)!),
    }));
    const createdAnalyticsLogs =
      await analyticsLogModel.insertMany(analyticsLogsWithIds);
    console.log(`✅ Created ${createdAnalyticsLogs.length} analytics logs`);

    // Display summary
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   👥 Users: ${createdUsers.length}`);
    console.log(`   📋 Tasks: ${createdTasks.length}`);
    console.log(`   📝 Subtasks: ${createdSubtasks.length}`);
    console.log(`   📊 Analytics Logs: ${createdAnalyticsLogs.length}`);

    console.log('\n🔑 Sample User Credentials:');
    createdUsers.forEach((user, index) => {
      console.log(
        `   ${index + 1}. ${user.name} (${user.email}) - Password: password123`,
      );
    });

    console.log('\n📅 Sample Task Deadlines:');
    createdTasks.forEach((task, index) => {
      console.log(
        `   ${index + 1}. ${task.title} - ${task.deadline.toISOString().split('T')[0]} (${task.status})`,
      );
    });

    await app.close();
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function if this file is executed directly
if (require.main === module) {
  seedDatabase();
}

export { seedDatabase, createSeedData };
