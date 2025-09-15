import { MongooseModuleOptions } from '@nestjs/mongoose';
import { _MONGO_URI } from '../../common/venv';

export const mongoConfig: MongooseModuleOptions = {
  uri: String(_MONGO_URI),
  retryWrites: true,
  w: 'majority',
  retryReads: true,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  bufferCommands: false,
  family: 4, // Force IPv4
};

export const mongoConfigAsync = {
  useFactory: (): MongooseModuleOptions => mongoConfig,
};
