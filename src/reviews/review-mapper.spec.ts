import { mapGoogleReviewToReviewInput } from './review-mapper';
import { GoogleReview } from '../google-business-profile/google-business-profile.types';

describe('mapGoogleReviewToReviewInput', () => {
  it('maps the Google review payload to the database review shape', () => {
    const googleReview: GoogleReview = {
      name: 'accounts/123/locations/456/reviews/review-1',
      reviewId: 'review-1',
      reviewer: {
        displayName: 'Asha Rao',
        profilePhotoUrl: 'https://example.com/photo.jpg',
        isAnonymous: false,
      },
      starRating: 'FIVE',
      comment: 'Excellent dosa and quick service.',
      createTime: '2026-01-02T03:04:05Z',
      updateTime: '2026-01-03T03:04:05Z',
    };

    expect(mapGoogleReviewToReviewInput(7, googleReview)).toEqual({
      restaurantId: 7,
      googleReviewId: 'review-1',
      googleReviewName: 'accounts/123/locations/456/reviews/review-1',
      rating: 5,
      reviewText: 'Excellent dosa and quick service.',
      authorName: 'Asha Rao',
      authorPhotoUrl: 'https://example.com/photo.jpg',
      authorIsAnonymous: false,
      reviewDate: '2026-01-02T03:04:05.000Z',
      lastUpdatedDate: '2026-01-03T03:04:05.000Z',
      rawJson: googleReview,
    });
  });

  it('uses a stable anonymous author label when Google omits a display name', () => {
    const googleReview: GoogleReview = {
      name: 'accounts/123/locations/456/reviews/review-2',
      reviewId: 'review-2',
      reviewer: {
        isAnonymous: true,
      },
      starRating: 'THREE',
      createTime: '2026-01-02T03:04:05Z',
      updateTime: '2026-01-02T03:04:05Z',
    };

    expect(mapGoogleReviewToReviewInput(7, googleReview)).toMatchObject({
      rating: 3,
      reviewText: '',
      authorName: 'Anonymous',
      authorPhotoUrl: null,
      authorIsAnonymous: true,
    });
  });
});
