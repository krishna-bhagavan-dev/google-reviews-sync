export type GoogleBusinessProfileMode = 'live' | 'fixture';

export interface GoogleBusinessProfileConfig {
  mode: GoogleBusinessProfileMode;
  clientId?: string;
  clientSecret?: string;
  refreshToken?: string;
  accessToken?: string;
  reviewsBaseUrl: string;
  accountManagementBaseUrl: string;
  businessInformationBaseUrl: string;
  reviewPageSize: number;
}

export interface RestaurantConfig {
  name: string;
  accountId: string;
  locationId: string;
}

export interface ReviewSyncConfig {
  enabled: boolean;
  cron: string;
  runOnBootstrap: boolean;
}
