import { Controller, Get, Post } from '@nestjs/common';
import { ReviewsSyncService } from './reviews-sync.service';
import { SyncLogRepository } from './sync-log.repository';

@Controller('sync')
export class SyncController {
  constructor(
    private readonly reviewsSyncService: ReviewsSyncService,
    private readonly syncLogRepository: SyncLogRepository,
  ) {}

  @Post('google-reviews')
  syncGoogleReviews() {
    return this.reviewsSyncService.syncConfiguredRestaurant();
  }

  @Get('logs')
  findRecentLogs() {
    return this.syncLogRepository.findRecent();
  }
}
