import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  GoogleBusinessProfileConfig,
  GoogleBusinessProfileMode,
  RestaurantConfig,
  ReviewSyncConfig,
} from './app-config.types';

@Injectable()
export class AppConfigService {
  constructor(private readonly configService: ConfigService) {}

  get port(): number {
    return this.getNumber('PORT', 3000);
  }

  get databasePath(): string {
    return this.getString('DATABASE_PATH', 'data/google-reviews-sync.sqlite');
  }

  get google(): GoogleBusinessProfileConfig {
    return {
      mode: this.getString(
        'GOOGLE_BUSINESS_PROFILE_MODE',
        'live',
      ) as GoogleBusinessProfileMode,
      clientId: this.getOptionalString('GOOGLE_CLIENT_ID'),
      clientSecret: this.getOptionalString('GOOGLE_CLIENT_SECRET'),
      refreshToken: this.getOptionalString('GOOGLE_REFRESH_TOKEN'),
      accessToken: this.getOptionalString('GOOGLE_ACCESS_TOKEN'),
      reviewsBaseUrl: this.getString(
        'GOOGLE_REVIEWS_BASE_URL',
        'https://mybusiness.googleapis.com/v4',
      ),
      accountManagementBaseUrl: this.getString(
        'GOOGLE_ACCOUNT_MANAGEMENT_BASE_URL',
        'https://mybusinessaccountmanagement.googleapis.com/v1',
      ),
      businessInformationBaseUrl: this.getString(
        'GOOGLE_BUSINESS_INFORMATION_BASE_URL',
        'https://mybusinessbusinessinformation.googleapis.com/v1',
      ),
      reviewPageSize: this.getNumber('GOOGLE_REVIEW_PAGE_SIZE', 50),
    };
  }

  get restaurant(): RestaurantConfig | null {
    const name = this.getOptionalString('RESTAURANT_NAME');
    const accountId = normalizeResourceId(
      this.getOptionalString('GOOGLE_ACCOUNT_ID'),
      'accounts/',
    );
    const locationId = normalizeResourceId(
      this.getOptionalString('GOOGLE_LOCATION_ID'),
      'locations/',
    );

    if (!name && !accountId && !locationId) {
      return null;
    }

    if (!name || !accountId || !locationId) {
      throw new Error(
        'RESTAURANT_NAME, GOOGLE_ACCOUNT_ID, and GOOGLE_LOCATION_ID must be set together',
      );
    }

    return {
      name,
      accountId,
      locationId,
    };
  }

  get sync(): ReviewSyncConfig {
    return {
      enabled: this.getBoolean('REVIEW_SYNC_ENABLED', true),
      cron: this.getString('REVIEW_SYNC_CRON', '0 */15 * * * *'),
      runOnBootstrap: this.getBoolean('REVIEW_SYNC_RUN_ON_BOOTSTRAP', false),
    };
  }

  private getString(key: string, fallback: string): string {
    return this.configService.get<string>(key) ?? fallback;
  }

  private getOptionalString(key: string): string | undefined {
    const value = this.configService.get<string>(key);
    return value && value.trim().length > 0 ? value.trim() : undefined;
  }

  private getNumber(key: string, fallback: number): number {
    const value = this.configService.get<string | number>(key);
    return value === undefined ? fallback : Number(value);
  }

  private getBoolean(key: string, fallback: boolean): boolean {
    const value = this.configService.get<string | boolean>(key);
    return value === undefined ? fallback : value === true || value === 'true';
  }
}

function normalizeResourceId(
  value: string | undefined,
  prefix: string,
): string | undefined {
  if (!value) {
    return undefined;
  }

  return value.startsWith(prefix) ? value.slice(prefix.length) : value;
}
