import { GoogleBusinessProfileMode } from './app-config.types';

const DEFAULTS = {
  DATABASE_PATH: 'data/google-reviews-sync.sqlite',
  GOOGLE_BUSINESS_PROFILE_MODE: 'live',
  GOOGLE_REVIEWS_BASE_URL: 'https://mybusiness.googleapis.com/v4',
  GOOGLE_ACCOUNT_MANAGEMENT_BASE_URL:
    'https://mybusinessaccountmanagement.googleapis.com/v1',
  GOOGLE_BUSINESS_INFORMATION_BASE_URL:
    'https://mybusinessbusinessinformation.googleapis.com/v1',
  GOOGLE_REVIEW_PAGE_SIZE: '50',
  REVIEW_SYNC_CRON: '0 */15 * * * *',
  REVIEW_SYNC_ENABLED: 'true',
  REVIEW_SYNC_RUN_ON_BOOTSTRAP: 'false',
  PORT: '3000',
} as const;

export function validateEnvironment(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const normalized: Record<string, unknown> = { ...DEFAULTS, ...config };

  normalized.GOOGLE_BUSINESS_PROFILE_MODE = validateMode(
    normalized.GOOGLE_BUSINESS_PROFILE_MODE,
  );
  normalized.GOOGLE_REVIEW_PAGE_SIZE = validateIntegerRange(
    'GOOGLE_REVIEW_PAGE_SIZE',
    normalized.GOOGLE_REVIEW_PAGE_SIZE,
    1,
    50,
  ).toString();
  normalized.PORT = validateIntegerRange(
    'PORT',
    normalized.PORT,
    1,
    65535,
  ).toString();
  normalized.REVIEW_SYNC_ENABLED = validateBoolean(
    'REVIEW_SYNC_ENABLED',
    normalized.REVIEW_SYNC_ENABLED,
  );
  normalized.REVIEW_SYNC_RUN_ON_BOOTSTRAP = validateBoolean(
    'REVIEW_SYNC_RUN_ON_BOOTSTRAP',
    normalized.REVIEW_SYNC_RUN_ON_BOOTSTRAP,
  );

  return normalized;
}

function validateMode(value: unknown): GoogleBusinessProfileMode {
  if (value === 'live' || value === 'fixture') {
    return value;
  }

  throw new Error(
    'GOOGLE_BUSINESS_PROFILE_MODE must be either "live" or "fixture"',
  );
}

function validateIntegerRange(
  key: string,
  value: unknown,
  min: number,
  max: number,
): number {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new Error(`${key} must be an integer between ${min} and ${max}`);
  }

  return parsed;
}

function validateBoolean(key: string, value: unknown): string {
  if (value === 'true' || value === 'false') {
    return value;
  }

  throw new Error(`${key} must be either "true" or "false"`);
}
