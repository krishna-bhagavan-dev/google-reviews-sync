import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppConfigModule } from '../config/app-config.module';
import { DatabaseModule } from '../database/database.module';
import { GoogleBusinessProfileModule } from '../google-business-profile/google-business-profile.module';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { ReviewsModule } from '../reviews/reviews.module';
import { SyncController } from './sync.controller';
import { ReviewsSyncScheduler } from './reviews-sync.scheduler';
import { ReviewsSyncService } from './reviews-sync.service';
import { SyncLogRepository } from './sync-log.repository';

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    ScheduleModule.forRoot(),
    GoogleBusinessProfileModule,
    RestaurantsModule,
    ReviewsModule,
  ],
  controllers: [SyncController],
  providers: [ReviewsSyncService, ReviewsSyncScheduler, SyncLogRepository],
})
export class SyncModule {}
