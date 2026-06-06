export interface GoogleAccount {
  name: string;
  accountName?: string;
  type?: string;
  role?: string;
}

export interface GoogleLocation {
  name: string;
  title?: string;
  storeCode?: string;
}

export interface GoogleReviewer {
  profilePhotoUrl?: string;
  displayName?: string;
  isAnonymous?: boolean;
}

export type GoogleStarRating =
  | 'STAR_RATING_UNSPECIFIED'
  | 'ONE'
  | 'TWO'
  | 'THREE'
  | 'FOUR'
  | 'FIVE';

export interface GoogleReview {
  name: string;
  reviewId: string;
  reviewer?: GoogleReviewer;
  starRating: GoogleStarRating;
  comment?: string;
  createTime: string;
  updateTime: string;
}

export interface GoogleAccountsResponse {
  accounts?: GoogleAccount[];
  nextPageToken?: string;
}

export interface GoogleLocationsResponse {
  locations?: GoogleLocation[];
  nextPageToken?: string;
  totalSize?: number;
}

export interface GoogleReviewsResponse {
  reviews?: GoogleReview[];
  averageRating?: number;
  totalReviewCount?: number;
  nextPageToken?: string;
}
