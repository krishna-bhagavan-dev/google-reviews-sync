import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from './../src/app.module';
import { AppController } from './../src/app.controller';
import { ReviewsService } from './../src/reviews/reviews.service';
import { ReviewsSyncService } from './../src/sync/reviews-sync.service';
import { SyncLogRepository } from './../src/sync/sync-log.repository';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    expect(app.get(AppController).getHello()).toBe('Hello World!');
  });

  it('syncs fixture Google reviews end to end without duplicates', async () => {
    const reviewsSyncService = app.get(ReviewsSyncService);
    const reviewsService = app.get(ReviewsService);
    const syncLogRepository = app.get(SyncLogRepository);

    await expect(
      reviewsSyncService.syncConfiguredRestaurant(),
    ).resolves.toEqual({
      restaurantId: 1,
      recordsProcessed: 2,
      recordsCreated: 2,
      recordsUpdated: 0,
      recordsUnchanged: 0,
    });

    expect(reviewsService.findByRestaurantId(1)).toEqual([
      expect.objectContaining({
        googleReviewId: 'fixture-review-1',
        rating: 5,
        authorName: 'Asha Rao',
      }),
      expect.objectContaining({
        googleReviewId: 'fixture-review-2',
        rating: 4,
        authorName: 'Ravi Kumar',
      }),
    ]);

    await expect(
      reviewsSyncService.syncConfiguredRestaurant(),
    ).resolves.toEqual({
      restaurantId: 1,
      recordsProcessed: 2,
      recordsCreated: 0,
      recordsUpdated: 0,
      recordsUnchanged: 2,
    });

    expect(reviewsService.findByRestaurantId(1)).toHaveLength(2);
    expect(syncLogRepository.findRecent()).toEqual([
      expect.objectContaining({ status: 'success', recordsProcessed: 2 }),
      expect.objectContaining({ status: 'success', recordsProcessed: 2 }),
    ]);
  });

  afterEach(async () => {
    await app?.close();
  });
});
