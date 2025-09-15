import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DatabaseService } from './database.service';
import { mongoConfigAsync } from './mongodb.config';

@Module({
  imports: [MongooseModule.forRootAsync(mongoConfigAsync)],
  providers: [DatabaseService],
  exports: [DatabaseService],
})
export class DatabaseModule {}
