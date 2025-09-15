import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection, ConnectionStates } from 'mongoose';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);

  constructor(@InjectConnection() private readonly connection: Connection) {}

  onModuleInit() {
    this.logger.log('Initializing database connection...');

    this.connection.on('connected', () => {
      this.logger.log('MongoDB connected successfully');
      this.logger.log(`Database: ${this.connection.db?.databaseName}`);
      this.logger.log(`Host: ${this.connection.host}`);
      this.logger.log(`Port: ${this.connection.port}`);
    });

    this.connection.on('error', (error) => {
      this.logger.error('MongoDB connection error:', error);
    });

    this.connection.on('disconnected', () => {
      this.logger.warn('MongoDB disconnected');
    });

    this.connection.on('reconnected', () => {
      this.logger.log('MongoDB reconnected');
    });
  }

  async onModuleDestroy() {
    this.logger.log('Closing database connection...');
    await this.connection.close();
    this.logger.log('Database connection closed');
  }

  isConnected(): boolean {
    return this.connection.readyState === ConnectionStates.connected;
  }

  async getConnectionInfo(): Promise<{
    readyState: number;
    collections?: unknown[];
  }> {
    return {
      readyState: this.connection.readyState,
      collections: await this.connection.db?.listCollections().toArray(),
    };
  }
}
