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

async function seedMinimalDatabase() {
  console.log('🌱 Starting minimal database seeding...');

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

    // Create minimal seed data
    const users = [
      {
        name: 'Test User',
        email: 'test@example.com',
        passwordHash: await bcrypt.hash('password123', 10),
      },
    ];

    const tasks = [
      {
        title: 'Sample Task 1',
        description: 'This is a sample task for testing',
        deadline: new Date('2024-12-20T15:30:00.000Z'),
        estimatedTime: 60,
        actualTime: 0,
        status: 'pending' as const,
        userId: '68c7f7698553a96d29fa8048',
      },
      {
        title: 'Sample Task 2',
        description: 'Another sample task for testing',
        deadline: new Date('2024-12-18T10:00:00.000Z'),
        estimatedTime: 120,
        actualTime: 100,
        status: 'completed' as const,
        userId: '68c7f7698553a96d29fa8048',
      },
    ];

    const subtasks = [
      {
        title: 'Subtask 1',
        status: 'pending' as const,
        parentTaskId: 'task1',
      },
      {
        title: 'Subtask 2',
        status: 'completed' as const,
        parentTaskId: 'task2',
      },
    ];

    const analyticsLogs = [
      {
        userId: 'user1',
        taskId: 'task2',
        completedAt: new Date('2024-12-18T10:20:00.000Z'),
        estimatedTime: 120,
        actualTime: 100,
        productivityScore: 83,
      },
    ];

    // Insert users
    console.log('👥 Creating users...');
    const createdUsers = await userModel.insertMany(users);
    console.log(`✅ Created ${createdUsers.length} users`);

    // Create user ID mapping
    const userIdMap = new Map<string, string>();
    createdUsers.forEach((user, index) => {
      userIdMap.set(`user${index + 1}`, user._id.toString());
    });

    // Insert tasks with mapped user IDs
    console.log('📋 Creating tasks...');
    const tasksWithUserIds = tasks.map((task) => ({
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
    const subtasksWithTaskIds = subtasks.map((subtask) => ({
      ...subtask,
      parentTaskId: new Types.ObjectId(taskIdMap.get(subtask.parentTaskId)!),
    }));
    const createdSubtasks = await subtaskModel.insertMany(subtasksWithTaskIds);
    console.log(`✅ Created ${createdSubtasks.length} subtasks`);

    // Insert analytics logs with mapped IDs
    console.log('📊 Creating analytics logs...');
    const analyticsLogsWithIds = analyticsLogs.map((log) => ({
      ...log,
      userId: new Types.ObjectId(userIdMap.get(log.userId)!),
      taskId: new Types.ObjectId(taskIdMap.get(log.taskId)!),
    }));
    const createdAnalyticsLogs =
      await analyticsLogModel.insertMany(analyticsLogsWithIds);
    console.log(`✅ Created ${createdAnalyticsLogs.length} analytics logs`);

    // Display summary
    console.log('\n🎉 Minimal database seeding completed successfully!');
    console.log('📊 Summary:');
    console.log(`   👥 Users: ${createdUsers.length}`);
    console.log(`   📋 Tasks: ${createdTasks.length}`);
    console.log(`   📝 Subtasks: ${createdSubtasks.length}`);
    console.log(`   📊 Analytics Logs: ${createdAnalyticsLogs.length}`);

    console.log('\n🔑 Test Credentials:');
    console.log('   Email: test@example.com');
    console.log('   Password: password123');

    console.log('\n🚀 Ready for testing!');

    await app.close();
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function if this file is executed directly
if (require.main === module) {
  seedMinimalDatabase();
}

export { seedMinimalDatabase };
