import { SqliteDatabaseService } from '../database/sqlite-database.service';
import { AppConfigService } from '../config/app-config.service';
import { GoogleBusinessProfileClient } from '../google-business-profile/google-business-profile.client';
import { RestaurantsRepository } from '../restaurants/restaurants.repository';
import { ReviewsRepository } from '../reviews/reviews.repository';
import { SyncLogRepository } from './sync-log.repository';
import { ReviewsSyncService } from './reviews-sync.service';

describe('ReviewsSyncService', () => {
  let database: SqliteDatabaseService;
  let restaurantsRepository: RestaurantsRepository;
  let reviewsRepository: ReviewsRepository;
  let syncLogRepository: SyncLogRepository;

  beforeEach(() => {
    database = new SqliteDatabaseService(':memory:');
    database.initialize();
    restaurantsRepository = new RestaurantsRepository(database);
    reviewsRepository = new ReviewsRepository(database);
    syncLogRepository = new SyncLogRepository(database);
  });

  afterEach(() => {
    database.close();
  });

  it('uses the fixture restaurant when fixture mode is enabled without restaurant env vars', async () => {
    const listReviews = jest.fn().mockResolvedValue([
      {
        name: 'accounts/demo-account/locations/demo-location/reviews/review-1',
        reviewId: 'review-1',
        reviewer: { displayName: 'Asha Rao', isAnonymous: false },
        starRating: 'FIVE',
        comment: 'Excellent dosa.',
        createTime: '2026-01-02T03:04:05Z',
        updateTime: '2026-01-03T03:04:05Z',
      },
    ]);
    const client = {
      listReviews,
    } as unknown as GoogleBusinessProfileClient;

    const service = new ReviewsSyncService(
      client,
      restaurantsRepository,
      reviewsRepository,
      syncLogRepository,
      {
        restaurant: null,
        google: {
          mode: 'fixture',
        },
      } as unknown as AppConfigService,
    );

    await expect(service.syncConfiguredRestaurant()).resolves.toEqual({
      restaurantId: 1,
      recordsProcessed: 1,
      recordsCreated: 1,
      recordsUpdated: 0,
      recordsUnchanged: 0,
    });
    expect(listReviews).toHaveBeenCalledWith(
      'accounts/demo-account/locations/demo-location',
    );
    expect(restaurantsRepository.findAll()).toEqual([
      expect.objectContaining({
        name: 'Demo Masala',
        googleAccountId: 'demo-account',
        googleLocationId: 'demo-location',
      }),
    ]);
  });

  it('syncs configured restaurant reviews, logs status, and stays idempotent', async () => {
    const client = {
      listReviews: jest.fn().mockResolvedValue([
        {
          name: 'accounts/123/locations/456/reviews/review-1',
          reviewId: 'review-1',
          reviewer: { displayName: 'Asha Rao', isAnonymous: false },
          starRating: 'FIVE',
          comment: 'Excellent dosa.',
          createTime: '2026-01-02T03:04:05Z',
          updateTime: '2026-01-03T03:04:05Z',
        },
      ]),
    } as unknown as GoogleBusinessProfileClient;

    const service = new ReviewsSyncService(
      client,
      restaurantsRepository,
      reviewsRepository,
      syncLogRepository,
      {
        restaurant: {
          name: 'Demo Masala',
          accountId: '123',
          locationId: '456',
        },
      } as unknown as AppConfigService,
    );

    await expect(service.syncConfiguredRestaurant()).resolves.toEqual({
      restaurantId: 1,
      recordsProcessed: 1,
      recordsCreated: 1,
      recordsUpdated: 0,
      recordsUnchanged: 0,
    });

    await expect(service.syncConfiguredRestaurant()).resolves.toEqual({
      restaurantId: 1,
      recordsProcessed: 1,
      recordsCreated: 0,
      recordsUpdated: 0,
      recordsUnchanged: 1,
    });

    expect(reviewsRepository.findByRestaurantId(1)).toHaveLength(1);
    expect(syncLogRepository.findRecent()).toEqual([
      expect.objectContaining({ status: 'success', recordsProcessed: 1 }),
      expect.objectContaining({ status: 'success', recordsProcessed: 1 }),
    ]);
  });

  it('marks the sync log as failed when Google review fetching fails', async () => {
    const client = {
      listReviews: jest
        .fn()
        .mockRejectedValue(new Error('Google API rejected the request')),
    } as unknown as GoogleBusinessProfileClient;

    const service = new ReviewsSyncService(
      client,
      restaurantsRepository,
      reviewsRepository,
      syncLogRepository,
      {
        restaurant: {
          name: 'Demo Masala',
          accountId: '123',
          locationId: '456',
        },
      } as unknown as AppConfigService,
    );

    await expect(service.syncConfiguredRestaurant()).rejects.toThrow(
      'Google API rejected the request',
    );

    expect(syncLogRepository.findRecent()).toEqual([
      expect.objectContaining({
        status: 'failed',
        failureMessage: 'Google API rejected the request',
      }),
    ]);
  });
});
