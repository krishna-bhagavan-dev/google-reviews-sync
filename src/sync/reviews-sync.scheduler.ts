import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { AppConfigService } from '../config/app-config.service';
import { ReviewsSyncService } from './reviews-sync.service';

const JOB_NAME = 'google-reviews-sync';

@Injectable()
export class ReviewsSyncScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(ReviewsSyncScheduler.name);
  private isRunning = false;

  constructor(
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly reviewsSyncService: ReviewsSyncService,
    private readonly config: AppConfigService,
  ) {}

  onApplicationBootstrap(): void {
    const syncConfig = this.config.sync;

    if (!syncConfig.enabled) {
      this.logger.log('Google review sync scheduler is disabled');
      return;
    }

    const job = new CronJob(syncConfig.cron, () => {
      void this.runScheduledSync();
    });

    this.schedulerRegistry.addCronJob(JOB_NAME, job);
    job.start();
    this.logger.log(
      `Google review sync scheduler registered with cron "${syncConfig.cron}"`,
    );

    if (syncConfig.runOnBootstrap) {
      void this.runScheduledSync();
    }
  }

  async runScheduledSync(): Promise<void> {
    if (this.isRunning) {
      this.logger.warn(
        'Previous Google review sync is still running; skipping',
      );
      return;
    }

    this.isRunning = true;

    try {
      const result = await this.reviewsSyncService.syncConfiguredRestaurant();
      this.logger.log(
        `Google review sync completed: processed=${result.recordsProcessed}, created=${result.recordsCreated}, updated=${result.recordsUpdated}, unchanged=${result.recordsUnchanged}`,
      );
    } catch (error) {
      this.logger.error(
        `Google review sync failed: ${getErrorMessage(error)}`,
        error instanceof Error ? error.stack : undefined,
      );
    } finally {
      this.isRunning = false;
    }
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
