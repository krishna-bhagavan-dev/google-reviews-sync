import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service';
import type { RestaurantConfig } from '../config/app-config.types';
import { GoogleBusinessProfileClient } from '../google-business-profile/google-business-profile.client';
import { RestaurantsRepository } from '../restaurants/restaurants.repository';
import { mapGoogleReviewToReviewInput } from '../reviews/review-mapper';
import { ReviewsRepository } from '../reviews/reviews.repository';
import { ReviewSyncResult } from './sync-log.types';
import { SyncLogRepository } from './sync-log.repository';

const FIXTURE_RESTAURANT: RestaurantConfig = {
  name: 'Demo Masala',
  accountId: 'demo-account',
  locationId: 'demo-location',
};

@Injectable()
export class ReviewsSyncService {
  constructor(
    private readonly googleBusinessProfileClient: GoogleBusinessProfileClient,
    private readonly restaurantsRepository: RestaurantsRepository,
    private readonly reviewsRepository: ReviewsRepository,
    private readonly syncLogRepository: SyncLogRepository,
    private readonly config: AppConfigService,
  ) {}

  async syncConfiguredRestaurant(): Promise<ReviewSyncResult> {
    const configuredRestaurant = this.getRestaurantForSync();

    const restaurant =
      this.restaurantsRepository.ensureConfigured(configuredRestaurant);
    const syncLog = this.syncLogRepository.createRunning(restaurant.id);

    try {
      const googleReviews = await this.googleBusinessProfileClient.listReviews(
        restaurant.googleLocationName,
      );
      const result: ReviewSyncResult = {
        restaurantId: restaurant.id,
        recordsProcessed: googleReviews.length,
        recordsCreated: 0,
        recordsUpdated: 0,
        recordsUnchanged: 0,
      };

      for (const googleReview of googleReviews) {
        const upsertResult = this.reviewsRepository.upsert(
          mapGoogleReviewToReviewInput(restaurant.id, googleReview),
        );

        if (upsertResult === 'created') {
          result.recordsCreated += 1;
        } else if (upsertResult === 'updated') {
          result.recordsUpdated += 1;
        } else {
          result.recordsUnchanged += 1;
        }
      }

      this.syncLogRepository.markSuccess(syncLog.id, result);
      return result;
    } catch (error) {
      this.syncLogRepository.markFailed(syncLog.id, getErrorMessage(error));
      throw error;
    }
  }

  private getRestaurantForSync(): RestaurantConfig {
    const configuredRestaurant = this.config.restaurant;

    if (configuredRestaurant) {
      return configuredRestaurant;
    }

    if (this.config.google.mode === 'fixture') {
      return FIXTURE_RESTAURANT;
    }

    throw new Error(
      'Set RESTAURANT_NAME, GOOGLE_ACCOUNT_ID, and GOOGLE_LOCATION_ID before running review sync',
    );
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
