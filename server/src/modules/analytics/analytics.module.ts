import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsLogSchema } from '../../common/schemas/analytics-log.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'AnalyticsLog', schema: AnalyticsLogSchema },
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
