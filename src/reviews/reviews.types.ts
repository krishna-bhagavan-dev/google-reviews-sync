import { GoogleReview } from '../google-business-profile/google-business-profile.types';

export interface ReviewInput {
  restaurantId: number;
  googleReviewId: string;
  googleReviewName: string;
  rating: number;
  reviewText: string;
  authorName: string;
  authorPhotoUrl: string | null;
  authorIsAnonymous: boolean;
  reviewDate: string;
  lastUpdatedDate: string;
  rawJson: GoogleReview | Record<string, unknown>;
}

export interface StoredReview extends ReviewInput {
  id: number;
  syncedAt: string;
  createdAt: string;
  updatedAt: string;
}

export type ReviewUpsertResult = 'created' | 'updated' | 'unchanged';
