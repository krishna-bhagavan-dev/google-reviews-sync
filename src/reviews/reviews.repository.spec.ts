import { SqliteDatabaseService } from '../database/sqlite-database.service';
import { RestaurantsRepository } from '../restaurants/restaurants.repository';
import { ReviewsRepository } from './reviews.repository';

describe('ReviewsRepository', () => {
  let database: SqliteDatabaseService;
  let repository: ReviewsRepository;

  beforeEach(() => {
    database = new SqliteDatabaseService(':memory:');
    database.initialize();
    new RestaurantsRepository(database).ensureConfigured({
      name: 'Demo Masala',
      accountId: '123',
      locationId: '456',
    });
    repository = new ReviewsRepository(database);
  });

  afterEach(() => {
    database.close();
  });

  it('creates a review once and ignores an unchanged duplicate on later syncs', () => {
    const review = {
      restaurantId: 1,
      googleReviewId: 'review-1',
      googleReviewName: 'accounts/123/locations/456/reviews/review-1',
      rating: 5,
      reviewText: 'Excellent dosa.',
      authorName: 'Asha Rao',
      authorPhotoUrl: null,
      authorIsAnonymous: false,
      reviewDate: '2026-01-02T03:04:05.000Z',
      lastUpdatedDate: '2026-01-03T03:04:05.000Z',
      rawJson: { reviewId: 'review-1' },
    };

    expect(repository.upsert(review)).toBe('created');
    expect(repository.upsert(review)).toBe('unchanged');
    expect(repository.findByRestaurantId(1)).toHaveLength(1);
  });

  it('updates the existing row when Google sends a changed review', () => {
    const review = {
      restaurantId: 1,
      googleReviewId: 'review-1',
      googleReviewName: 'accounts/123/locations/456/reviews/review-1',
      rating: 5,
      reviewText: 'Excellent dosa.',
      authorName: 'Asha Rao',
      authorPhotoUrl: null,
      authorIsAnonymous: false,
      reviewDate: '2026-01-02T03:04:05.000Z',
      lastUpdatedDate: '2026-01-03T03:04:05.000Z',
      rawJson: { reviewId: 'review-1' },
    };

    repository.upsert(review);

    expect(
      repository.upsert({
        ...review,
        rating: 4,
        reviewText: 'Updated after a second visit.',
        lastUpdatedDate: '2026-01-04T03:04:05.000Z',
        rawJson: {
          reviewId: 'review-1',
          comment: 'Updated after a second visit.',
        },
      }),
    ).toBe('updated');

    expect(repository.findByRestaurantId(1)).toEqual([
      expect.objectContaining({
        googleReviewId: 'review-1',
        rating: 4,
        reviewText: 'Updated after a second visit.',
        lastUpdatedDate: '2026-01-04T03:04:05.000Z',
      }),
    ]);
  });
});
