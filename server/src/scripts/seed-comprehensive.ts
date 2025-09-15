import { NestFactory } from '@nestjs/core';
import { AppModule } from '../modules/app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserDocument } from '../common/schemas/user.schema';
import { TaskDocument } from '../common/schemas/task.schema';
import { SubTaskDocument } from '../common/schemas/subtask.schema';
import { AnalyticsLogDocument } from '../common/schemas/analytics-log.schema';
import { Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

interface ComprehensiveSeedData {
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

async function createComprehensiveSeedData(): Promise<ComprehensiveSeedData> {
  // Create more diverse users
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
    {
      name: 'Emily Davis',
      email: 'emily.davis@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
    },
    {
      name: 'Alex Chen',
      email: 'alex.chen@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
    },
    {
      name: 'Lisa Rodriguez',
      email: 'lisa.rodriguez@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
    },
  ];

  // Create comprehensive tasks with various deadlines and statuses
  const tasks = [
    // John Doe's tasks (Project Manager)
    {
      title: 'Project Planning and Roadmap',
      description:
        'Create comprehensive project roadmap and timeline for Q1 2025',
      deadline: new Date('2024-12-20T15:30:00.000Z'),
      estimatedTime: 180,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Team Performance Review',
      description:
        'Conduct quarterly team performance reviews and feedback sessions',
      deadline: new Date('2024-12-18T10:00:00.000Z'),
      estimatedTime: 240,
      actualTime: 220,
      status: 'completed' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Budget Planning for 2025',
      description:
        'Plan and allocate budget for all departments for the next year',
      deadline: new Date('2024-12-25T17:00:00.000Z'),
      estimatedTime: 300,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Stakeholder Meeting Preparation',
      description:
        'Prepare materials and presentations for upcoming stakeholder meeting',
      deadline: new Date('2024-12-22T09:00:00.000Z'),
      estimatedTime: 120,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },

    // Jane Smith's tasks (UI/UX Designer)
    {
      title: 'Design System Update',
      description:
        'Update the design system with new components and guidelines',
      deadline: new Date('2024-12-19T14:00:00.000Z'),
      estimatedTime: 200,
      actualTime: 185,
      status: 'completed' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Mobile App Wireframes',
      description: 'Create detailed wireframes for the mobile application',
      deadline: new Date('2024-12-21T11:00:00.000Z'),
      estimatedTime: 150,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'User Research Analysis',
      description: 'Analyze user research data and create insights report',
      deadline: new Date('2024-12-23T16:00:00.000Z'),
      estimatedTime: 180,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Prototype Testing',
      description: 'Conduct usability testing with the new prototype',
      deadline: new Date('2024-12-26T13:00:00.000Z'),
      estimatedTime: 120,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },

    // Mike Johnson's tasks (Backend Developer)
    {
      title: 'API Documentation',
      description: 'Create comprehensive API documentation for all endpoints',
      deadline: new Date('2024-12-17T12:00:00.000Z'),
      estimatedTime: 240,
      actualTime: 220,
      status: 'completed' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Database Optimization',
      description: 'Optimize database queries and add necessary indexes',
      deadline: new Date('2024-12-20T09:00:00.000Z'),
      estimatedTime: 300,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Unit Test Coverage',
      description: 'Achieve 90% unit test coverage for all modules',
      deadline: new Date('2024-12-24T18:00:00.000Z'),
      estimatedTime: 400,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Performance Monitoring Setup',
      description: 'Set up comprehensive performance monitoring and alerting',
      deadline: new Date('2024-12-27T15:00:00.000Z'),
      estimatedTime: 180,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },

    // Sarah Wilson's tasks (Marketing Manager)
    {
      title: 'Q1 Marketing Campaign',
      description: 'Plan and execute Q1 2025 marketing campaign',
      deadline: new Date('2024-12-18T13:00:00.000Z'),
      estimatedTime: 360,
      actualTime: 340,
      status: 'completed' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Social Media Strategy',
      description: 'Develop comprehensive social media strategy for 2025',
      deadline: new Date('2024-12-22T10:00:00.000Z'),
      estimatedTime: 200,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Content Calendar Creation',
      description: 'Create content calendar for the next 3 months',
      deadline: new Date('2024-12-25T14:00:00.000Z'),
      estimatedTime: 150,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },

    // David Brown's tasks (DevOps Engineer)
    {
      title: 'Infrastructure Security Audit',
      description: 'Conduct comprehensive security audit of all infrastructure',
      deadline: new Date('2024-12-20T09:00:00.000Z'),
      estimatedTime: 480,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'CI/CD Pipeline Optimization',
      description: 'Optimize CI/CD pipeline for faster deployments',
      deadline: new Date('2024-12-23T11:00:00.000Z'),
      estimatedTime: 240,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Production Deployment',
      description: 'Deploy latest version to production environment',
      deadline: new Date('2024-12-28T20:00:00.000Z'),
      estimatedTime: 120,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },

    // Emily Davis's tasks (Frontend Developer)
    {
      title: 'Component Library Development',
      description: 'Develop reusable component library for the application',
      deadline: new Date('2024-12-19T16:00:00.000Z'),
      estimatedTime: 300,
      actualTime: 280,
      status: 'completed' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Responsive Design Implementation',
      description: 'Implement responsive design for all screen sizes',
      deadline: new Date('2024-12-21T14:00:00.000Z'),
      estimatedTime: 200,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Performance Optimization',
      description: 'Optimize frontend performance and loading times',
      deadline: new Date('2024-12-24T12:00:00.000Z'),
      estimatedTime: 180,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },

    // Alex Chen's tasks (Data Analyst)
    {
      title: 'Analytics Dashboard Development',
      description: 'Develop comprehensive analytics dashboard',
      deadline: new Date('2024-12-18T15:00:00.000Z'),
      estimatedTime: 240,
      actualTime: 225,
      status: 'completed' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Data Pipeline Setup',
      description: 'Set up automated data pipeline for real-time analytics',
      deadline: new Date('2024-12-22T11:00:00.000Z'),
      estimatedTime: 300,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Report Generation System',
      description: 'Create automated report generation system',
      deadline: new Date('2024-12-26T16:00:00.000Z'),
      estimatedTime: 200,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },

    // Lisa Rodriguez's tasks (QA Engineer)
    {
      title: 'Test Automation Framework',
      description: 'Develop comprehensive test automation framework',
      deadline: new Date('2024-12-17T14:00:00.000Z'),
      estimatedTime: 360,
      actualTime: 340,
      status: 'completed' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Regression Testing',
      description: 'Conduct comprehensive regression testing',
      deadline: new Date('2024-12-21T10:00:00.000Z'),
      estimatedTime: 240,
      actualTime: 0,
      status: 'in-progress' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
    {
      title: 'Performance Testing',
      description: 'Conduct load and performance testing',
      deadline: new Date('2024-12-25T13:00:00.000Z'),
      estimatedTime: 180,
      actualTime: 0,
      status: 'pending' as const,
      userId: '68c7f7698553a96d29fa8048',
    },
  ];

  // Create comprehensive subtasks
  const subtasks = [
    // Project Planning subtasks
    {
      title: 'Define project scope and objectives',
      status: 'completed' as const,
      parentTaskId: 'task1',
    },
    {
      title: 'Create detailed timeline with milestones',
      status: 'pending' as const,
      parentTaskId: 'task1',
    },
    {
      title: 'Identify resource requirements',
      status: 'pending' as const,
      parentTaskId: 'task1',
    },
    {
      title: 'Risk assessment and mitigation planning',
      status: 'pending' as const,
      parentTaskId: 'task1',
    },

    // Team Performance Review subtasks
    {
      title: 'Collect 360-degree feedback',
      status: 'completed' as const,
      parentTaskId: 'task2',
    },
    {
      title: 'Schedule one-on-one meetings',
      status: 'completed' as const,
      parentTaskId: 'task2',
    },
    {
      title: 'Create performance improvement plans',
      status: 'completed' as const,
      parentTaskId: 'task2',
    },

    // Design System Update subtasks
    {
      title: 'Audit existing components',
      status: 'completed' as const,
      parentTaskId: 'task5',
    },
    {
      title: 'Create new component specifications',
      status: 'completed' as const,
      parentTaskId: 'task5',
    },
    {
      title: 'Update design tokens and variables',
      status: 'completed' as const,
      parentTaskId: 'task5',
    },
    {
      title: 'Document component usage guidelines',
      status: 'pending' as const,
      parentTaskId: 'task5',
    },

    // API Documentation subtasks
    {
      title: 'Document authentication endpoints',
      status: 'completed' as const,
      parentTaskId: 'task9',
    },
    {
      title: 'Document user management endpoints',
      status: 'completed' as const,
      parentTaskId: 'task9',
    },
    {
      title: 'Document task management endpoints',
      status: 'completed' as const,
      parentTaskId: 'task9',
    },
    {
      title: 'Create API usage examples',
      status: 'completed' as const,
      parentTaskId: 'task9',
    },

    // Database Optimization subtasks
    {
      title: 'Analyze slow queries',
      status: 'pending' as const,
      parentTaskId: 'task10',
    },
    {
      title: 'Add missing indexes',
      status: 'pending' as const,
      parentTaskId: 'task10',
    },
    {
      title: 'Optimize query performance',
      status: 'pending' as const,
      parentTaskId: 'task10',
    },
    {
      title: 'Monitor database performance',
      status: 'pending' as const,
      parentTaskId: 'task10',
    },

    // Q1 Marketing Campaign subtasks
    {
      title: 'Define target audience',
      status: 'completed' as const,
      parentTaskId: 'task13',
    },
    {
      title: 'Create campaign messaging',
      status: 'completed' as const,
      parentTaskId: 'task13',
    },
    {
      title: 'Design marketing materials',
      status: 'completed' as const,
      parentTaskId: 'task13',
    },
    {
      title: 'Launch campaign across channels',
      status: 'completed' as const,
      parentTaskId: 'task13',
    },

    // Component Library Development subtasks
    {
      title: 'Design component architecture',
      status: 'completed' as const,
      parentTaskId: 'task19',
    },
    {
      title: 'Implement base components',
      status: 'completed' as const,
      parentTaskId: 'task19',
    },
    {
      title: 'Create component documentation',
      status: 'completed' as const,
      parentTaskId: 'task19',
    },
    {
      title: 'Add component testing',
      status: 'pending' as const,
      parentTaskId: 'task19',
    },

    // Analytics Dashboard Development subtasks
    {
      title: 'Design dashboard layout',
      status: 'completed' as const,
      parentTaskId: 'task22',
    },
    {
      title: 'Implement data visualization components',
      status: 'completed' as const,
      parentTaskId: 'task22',
    },
    {
      title: 'Connect to data sources',
      status: 'completed' as const,
      parentTaskId: 'task22',
    },
    {
      title: 'Add interactive features',
      status: 'pending' as const,
      parentTaskId: 'task22',
    },

    // Test Automation Framework subtasks
    {
      title: 'Set up testing framework',
      status: 'completed' as const,
      parentTaskId: 'task25',
    },
    {
      title: 'Create test utilities and helpers',
      status: 'completed' as const,
      parentTaskId: 'task25',
    },
    {
      title: 'Implement page object model',
      status: 'completed' as const,
      parentTaskId: 'task25',
    },
    {
      title: 'Integrate with CI/CD pipeline',
      status: 'pending' as const,
      parentTaskId: 'task25',
    },
  ];

  // Create comprehensive analytics logs
  const analyticsLogs = [
    // Completed tasks analytics
    {
      userId: '68c7f7698553a96d29fa8048',
      taskId: 'task2',
      completedAt: new Date('2024-12-18T10:20:00.000Z'),
      estimatedTime: 240,
      actualTime: 220,
      productivityScore: 92,
    },
    {
      userId: '68c7f7698553a96d29fa8048',
      taskId: 'task5',
      completedAt: new Date('2024-12-19T14:25:00.000Z'),
      estimatedTime: 200,
      actualTime: 185,
      productivityScore: 93,
    },
    {
      userId: '68c7f7698553a96d29fa8048',
      taskId: 'task9',
      completedAt: new Date('2024-12-17T12:40:00.000Z'),
      estimatedTime: 240,
      actualTime: 220,
      productivityScore: 92,
    },
    {
      userId: '68c7f7698553a96d29fa8048',
      taskId: 'task13',
      completedAt: new Date('2024-12-18T13:40:00.000Z'),
      estimatedTime: 360,
      actualTime: 340,
      productivityScore: 94,
    },
    {
      userId: '68c7f7698553a96d29fa8048',
      taskId: 'task19',
      completedAt: new Date('2024-12-19T16:40:00.000Z'),
      estimatedTime: 300,
      actualTime: 280,
      productivityScore: 93,
    },
    {
      userId: '68c7f7698553a96d29fa8048',
      taskId: 'task22',
      completedAt: new Date('2024-12-18T15:45:00.000Z'),
      estimatedTime: 240,
      actualTime: 225,
      productivityScore: 94,
    },
    {
      userId: '68c7f7698553a96d29fa8048',
      taskId: 'task25',
      completedAt: new Date('2024-12-17T14:40:00.000Z'),
      estimatedTime: 360,
      actualTime: 340,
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

async function seedComprehensiveDatabase() {
  console.log('🌱 Starting comprehensive database seeding...');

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

    // Create comprehensive seed data
    const seedData = await createComprehensiveSeedData();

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

    // Display comprehensive summary
    console.log('\n🎉 Comprehensive database seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   👥 Users: ${createdUsers.length}`);
    console.log(`   📋 Tasks: ${createdTasks.length}`);
    console.log(`   📝 Subtasks: ${createdSubtasks.length}`);
    console.log(`   📊 Analytics Logs: ${createdAnalyticsLogs.length}`);

    console.log('\n🔑 User Credentials (Password: password123):');
    createdUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.name} (${user.email})`);
    });

    console.log('\n📅 Task Distribution by Status:');
    const statusCounts = createdTasks.reduce(
      (acc, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`   ${status}: ${count} tasks`);
    });

    console.log('\n📊 Analytics Summary:');
    const avgProductivity =
      createdAnalyticsLogs.reduce(
        (sum, log) => sum + log.productivityScore,
        0,
      ) / createdAnalyticsLogs.length;
    console.log(
      `   Average Productivity Score: ${avgProductivity.toFixed(2)}%`,
    );
    console.log(
      `   Total Estimated Time: ${createdAnalyticsLogs.reduce((sum, log) => sum + log.estimatedTime, 0)} minutes`,
    );
    console.log(
      `   Total Actual Time: ${createdAnalyticsLogs.reduce((sum, log) => sum + log.actualTime, 0)} minutes`,
    );

    console.log('\n🚀 Ready for testing! You can now:');
    console.log('   • Test all API endpoints with realistic data');
    console.log('   • View calendar with tasks across different dates');
    console.log('   • Analyze productivity metrics and completion rates');
    console.log('   • Test filtering and search functionality');

    await app.close();
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function if this file is executed directly
if (require.main === module) {
  seedComprehensiveDatabase();
}

export { seedComprehensiveDatabase, createComprehensiveSeedData };
