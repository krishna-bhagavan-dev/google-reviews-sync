import {
  GoogleReview,
  GoogleStarRating,
} from '../google-business-profile/google-business-profile.types';
import { ReviewInput } from './reviews.types';

const STAR_RATING_TO_NUMBER: Record<GoogleStarRating, number> = {
  STAR_RATING_UNSPECIFIED: 0,
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

export function mapGoogleReviewToReviewInput(
  restaurantId: number,
  review: GoogleReview,
): ReviewInput {
  const isAnonymous = review.reviewer?.isAnonymous ?? false;

  return {
    restaurantId,
    googleReviewId: review.reviewId,
    googleReviewName: review.name,
    rating: STAR_RATING_TO_NUMBER[review.starRating],
    reviewText: review.comment ?? '',
    authorName:
      review.reviewer?.displayName ?? (isAnonymous ? 'Anonymous' : 'Unknown'),
    authorPhotoUrl: review.reviewer?.profilePhotoUrl ?? null,
    authorIsAnonymous: isAnonymous,
    reviewDate: normalizeTimestamp(review.createTime),
    lastUpdatedDate: normalizeTimestamp(review.updateTime),
    rawJson: review,
  };
}

function normalizeTimestamp(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid Google review timestamp: ${value}`);
  }

  return date.toISOString();
}
