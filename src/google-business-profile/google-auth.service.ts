import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service';

interface TokenResponse {
  access_token: string;
  expires_in?: number;
}

@Injectable()
export class GoogleAuthService {
  private cachedAccessToken?: string;
  private expiresAt = 0;

  constructor(private readonly config: AppConfigService) {}

  async getAccessToken(): Promise<string> {
    const google = this.config.google;

    if (google.accessToken) {
      return google.accessToken;
    }

    if (this.cachedAccessToken && Date.now() < this.expiresAt - 60_000) {
      return this.cachedAccessToken;
    }

    if (!google.clientId || !google.clientSecret || !google.refreshToken) {
      throw new Error(
        'Set GOOGLE_ACCESS_TOKEN or GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN for live Google Business Profile access',
      );
    }

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: google.clientId,
        client_secret: google.clientSecret,
        refresh_token: google.refreshToken,
        grant_type: 'refresh_token',
      }),
    });

    if (!response.ok) {
      throw new Error(
        `Google OAuth token refresh failed with HTTP ${response.status}: ${await response.text()}`,
      );
    }

    const tokenResponse = (await response.json()) as TokenResponse;

    this.cachedAccessToken = tokenResponse.access_token;
    this.expiresAt =
      Date.now() + Math.max(tokenResponse.expires_in ?? 3600, 1) * 1000;

    return this.cachedAccessToken;
  }
}
