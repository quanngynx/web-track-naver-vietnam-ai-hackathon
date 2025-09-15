import { NestFactory } from '@nestjs/core';
import { AppModule } from '../modules/app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { UserDocument } from '../common/schemas/user.schema';
import { TaskDocument } from '../common/schemas/task.schema';
import { SubTaskDocument } from '../common/schemas/subtask.schema';
import { AnalyticsLogDocument } from '../common/schemas/analytics-log.schema';
import { KeyTokenDocument } from '../common/schemas/key-token.schema';

type Status = 'pending' | 'in-progress' | 'completed';

const toObjectId = (id: string): Types.ObjectId => new Types.ObjectId(id);

async function ensureUserExists(
  userModel: Model<UserDocument>,
  userId: string,
) {
  const user = await userModel.findById(userId);
  if (!user) {
    // Create a placeholder user with provided _id
    const passwordHash = await bcrypt.hash('password123', 10);
    await userModel.create({
      _id: new Types.ObjectId(userId),
      name: 'Seeded User',
      email: `seeded_${userId.slice(-6)}@example.com`,
      passwordHash,
    } as unknown as UserDocument);
  }
}

function buildTasks(userId: string): Array<{
  title: string;
  description: string;
  deadline: Date;
  estimatedTime: number;
  actualTime: number;
  status: Status;
  userId: Types.ObjectId;
}> {
  const now = new Date();
  const days = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);
  return [
    {
      title: 'Kickoff planning',
      description: 'Plan scope, milestones, and responsibilities',
      deadline: days(3),
      estimatedTime: 180,
      actualTime: 0,
      status: 'pending',
      userId: toObjectId(userId),
    },
    {
      title: 'Implement core feature',
      description: 'Build main user story end-to-end',
      deadline: days(7),
      estimatedTime: 480,
      actualTime: 120,
      status: 'in-progress',
      userId: toObjectId(userId),
    },
    {
      title: 'Write documentation',
      description: 'Add README and API docs',
      deadline: days(10),
      estimatedTime: 120,
      actualTime: 0,
      status: 'pending',
      userId: toObjectId(userId),
    },
    {
      title: 'Retrospective',
      description: 'Review outcomes and lessons learned',
      deadline: days(-1),
      estimatedTime: 60,
      actualTime: 55,
      status: 'completed',
      userId: toObjectId(userId),
    },
  ];
}

function buildSubtasks(taskIds: Types.ObjectId[]): Array<{
  title: string;
  status: 'pending' | 'completed';
  parentTaskId: Types.ObjectId;
}> {
  const [t1, t2] = taskIds;
  return [
    { title: 'Define scope', status: 'completed', parentTaskId: t1 },
    { title: 'Create timeline', status: 'pending', parentTaskId: t1 },
    { title: 'Implement API', status: 'pending', parentTaskId: t2 },
    { title: 'Implement UI', status: 'pending', parentTaskId: t2 },
  ];
}

function buildAnalytics(
  userId: string,
  taskIds: Types.ObjectId[],
): Array<{
  userId: Types.ObjectId;
  taskId: Types.ObjectId;
  completedAt: Date;
  estimatedTime: number;
  actualTime: number;
  productivityScore: number;
}> {
  const [completedTask] = taskIds.slice(-1);
  return [
    {
      userId: toObjectId(userId),
      taskId: completedTask,
      completedAt: new Date(),
      estimatedTime: 60,
      actualTime: 55,
      productivityScore: 92,
    },
  ];
}

async function ensureKeyToken(
  keyTokenModel: Model<KeyTokenDocument>,
  userId: string,
) {
  const existing = await keyTokenModel.findOne({ userId });
  if (existing) return;
  // This project issues real keys on login; for seed we store placeholders
  await keyTokenModel.create({
    userId,
    privateKey: 'seed_private_key',
    publicKey: 'seed_public_key',
    refreshToken: 'seed_refresh_token',
    refreshTokenUsed: [],
  } as unknown as KeyTokenDocument);
}

async function seedForUser(rawUserId?: string) {
  if (!rawUserId) {
    console.error('Usage: ts-node src/scripts/seed-for-user.ts <userId>');
    process.exit(1);
  }

  // Validate ObjectId
  if (!Types.ObjectId.isValid(rawUserId)) {
    console.error('Provided userId is not a valid Mongo ObjectId');
    process.exit(1);
  }

  console.log(`🌱 Seeding data for userId=${rawUserId} ...`);

  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const userModel = app.get<Model<UserDocument>>(getModelToken('User'));
    const taskModel = app.get<Model<TaskDocument>>(getModelToken('Task'));
    const subtaskModel = app.get<Model<SubTaskDocument>>(
      getModelToken('SubTask'),
    );
    const analyticsLogModel = app.get<Model<AnalyticsLogDocument>>(
      getModelToken('AnalyticsLog'),
    );
    const keyTokenModel = app.get<Model<KeyTokenDocument>>(
      getModelToken('KeyToken'),
    );

    await ensureUserExists(userModel, rawUserId);

    const tasks = buildTasks(rawUserId);
    const createdTasks = await taskModel.insertMany(tasks);

    const subtasks = buildSubtasks(
      createdTasks.slice(0, 2).map((t) => toObjectId(t._id)),
    );
    await subtaskModel.insertMany(subtasks);

    const analytics = buildAnalytics(rawUserId, [
      toObjectId(createdTasks[createdTasks.length - 1]._id),
    ]);
    await analyticsLogModel.insertMany(analytics);

    await ensureKeyToken(keyTokenModel, rawUserId);

    console.log('✅ Seeded:');
    console.log(`   📋 Tasks: ${createdTasks.length}`);
    console.log('   📝 Subtasks: 4');
    console.log('   📊 Analytics Logs: 1');
    console.log('   🔑 KeyToken: ensured');
  } catch (err) {
    console.error('❌ Error during seeding:', err);
    process.exit(1);
  } finally {
    await app.close();
  }
}

if (require.main === module) {
  const [, , userIdArg] = process.argv;
  // Allow passing raw hex id without ObjectId casting here; we validate above
  void seedForUser(userIdArg);
}

export { seedForUser };
