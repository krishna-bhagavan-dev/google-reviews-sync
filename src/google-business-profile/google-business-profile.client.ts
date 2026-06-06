import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service';
import { GoogleAuthService } from './google-auth.service';
import {
  GoogleAccount,
  GoogleAccountsResponse,
  GoogleLocation,
  GoogleLocationsResponse,
  GoogleReview,
  GoogleReviewsResponse,
} from './google-business-profile.types';

type FetchFunction = (input: URL, init?: RequestInit) => Promise<Response>;

@Injectable()
export class GoogleBusinessProfileClient {
  constructor(
    private readonly config: Pick<AppConfigService, 'google'>,
    private readonly authService: GoogleAuthService,
    private readonly fetchFn: FetchFunction = fetch,
  ) {}

  async listAccounts(): Promise<GoogleAccount[]> {
    if (this.config.google.mode === 'fixture') {
      return fixtureAccounts;
    }

    const accounts: GoogleAccount[] = [];
    let pageToken: string | undefined;

    do {
      const url = new URL(
        `${this.config.google.accountManagementBaseUrl}/accounts`,
      );
      url.searchParams.set('pageSize', '20');

      if (pageToken) {
        url.searchParams.set('pageToken', pageToken);
      }

      const response = await this.getJson<GoogleAccountsResponse>(url);
      accounts.push(...(response.accounts ?? []));
      pageToken = response.nextPageToken;
    } while (pageToken);

    return accounts;
  }

  async listLocations(accountNameOrId: string): Promise<GoogleLocation[]> {
    if (this.config.google.mode === 'fixture') {
      return fixtureLocations;
    }

    const locations: GoogleLocation[] = [];
    const accountName = accountNameOrId.startsWith('accounts/')
      ? accountNameOrId
      : `accounts/${accountNameOrId}`;
    let pageToken: string | undefined;

    do {
      const url = new URL(
        `${this.config.google.businessInformationBaseUrl}/${accountName}/locations`,
      );
      url.searchParams.set('pageSize', '100');
      url.searchParams.set('readMask', 'name,title,storeCode');

      if (pageToken) {
        url.searchParams.set('pageToken', pageToken);
      }

      const response = await this.getJson<GoogleLocationsResponse>(url);
      locations.push(...(response.locations ?? []));
      pageToken = response.nextPageToken;
    } while (pageToken);

    return locations;
  }

  async listReviews(parent: string): Promise<GoogleReview[]> {
    if (this.config.google.mode === 'fixture') {
      return fixtureReviews;
    }

    const reviews: GoogleReview[] = [];
    let pageToken: string | undefined;

    do {
      const url = new URL(
        `${this.config.google.reviewsBaseUrl}/${parent}/reviews`,
      );
      url.searchParams.set(
        'pageSize',
        this.config.google.reviewPageSize.toString(),
      );
      url.searchParams.set('orderBy', 'updateTime desc');

      if (pageToken) {
        url.searchParams.set('pageToken', pageToken);
      }

      const response = await this.getJson<GoogleReviewsResponse>(url);
      reviews.push(...(response.reviews ?? []));
      pageToken = response.nextPageToken;
    } while (pageToken);

    return reviews;
  }

  private async getJson<T>(url: URL): Promise<T> {
    const accessToken = await this.authService.getAccessToken();
    const response = await this.fetchFn(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(
        `Google Business Profile request failed with HTTP ${response.status}: ${await response.text()}`,
      );
    }

    return (await response.json()) as T;
  }
}

const fixtureAccounts: GoogleAccount[] = [
  {
    name: 'accounts/demo-account',
    accountName: 'Demo Restaurant Group',
    type: 'LOCATION_GROUP',
    role: 'OWNER',
  },
];

const fixtureLocations: GoogleLocation[] = [
  {
    name: 'locations/demo-location',
    title: 'Demo Masala',
    storeCode: 'DEMO-MASALA-001',
  },
];

const fixtureReviews: GoogleReview[] = [
  {
    name: 'accounts/demo-account/locations/demo-location/reviews/fixture-review-1',
    reviewId: 'fixture-review-1',
    reviewer: {
      displayName: 'Asha Rao',
      isAnonymous: false,
    },
    starRating: 'FIVE',
    comment: 'Excellent dosa and quick service.',
    createTime: '2026-01-02T03:04:05Z',
    updateTime: '2026-01-03T03:04:05Z',
  },
  {
    name: 'accounts/demo-account/locations/demo-location/reviews/fixture-review-2',
    reviewId: 'fixture-review-2',
    reviewer: {
      displayName: 'Ravi Kumar',
      isAnonymous: false,
    },
    starRating: 'FOUR',
    comment: 'Great thali. The lunch rush was busy but worth it.',
    createTime: '2026-01-01T12:00:00Z',
    updateTime: '2026-01-01T12:00:00Z',
  },
];
