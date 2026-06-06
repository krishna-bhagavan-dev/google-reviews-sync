# Google Reviews Sync

NestJS service that syncs Google Business Profile reviews for a selected restaurant into a local SQLite database.

## What It Does

- Lists accessible Google Business Profile accounts and locations.
- Stores the selected restaurant profile locally.
- Runs a configurable scheduled sync for Google reviews.
- Persists review ID, rating, text, author, review date, and last updated date.
- Prevents duplicates with a unique `(restaurant_id, google_review_id)` constraint.
- Logs sync status, processed counts, created/updated counts, and failures.

## Google API Notes

The sync uses the official Google Business Profile Reviews API:

```http
GET https://mybusiness.googleapis.com/v4/{parent=accounts/*/locations/*}/reviews
```

The request uses `orderBy=updateTime desc` and a configurable `pageSize` up to Google’s maximum of 50. Live access requires the `https://www.googleapis.com/auth/business.manage` OAuth scope and a verified location.

Account/location discovery uses:

```http
GET https://mybusinessaccountmanagement.googleapis.com/v1/accounts
GET https://mybusinessbusinessinformation.googleapis.com/v1/{parent=accounts/*}/locations?readMask=name,title,storeCode
```

## Environment

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

For scheduled live sync, set the selected Google Business Profile restaurant:

```txt
GOOGLE_BUSINESS_PROFILE_MODE=live
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REFRESH_TOKEN=...
RESTAURANT_NAME=Your Restaurant Name
GOOGLE_ACCOUNT_ID=accounts/123456789
GOOGLE_LOCATION_ID=locations/987654321
REVIEW_SYNC_CRON=0 */15 * * * *
```

`GOOGLE_ACCOUNT_ID` and `GOOGLE_LOCATION_ID` also accept raw IDs without the `accounts/` or `locations/` prefix.

## Local Fixture Demo

This demonstrates the full sync flow without Google credentials:

```txt
GOOGLE_BUSINESS_PROFILE_MODE=fixture
REVIEW_SYNC_ENABLED=false
```

When no restaurant variables are set in fixture mode, the app automatically uses `Demo Masala` with `demo-account` and `demo-location`. You can still set `RESTAURANT_NAME`, `GOOGLE_ACCOUNT_ID`, and `GOOGLE_LOCATION_ID` if you want the fixture records stored under a different local restaurant row.

Run the API:

```bash
npm run start:dev
```

Trigger sync and inspect persisted data:

```bash
curl -X POST http://localhost:3000/sync/google-reviews
curl http://localhost:3000/restaurants/1/reviews
curl http://localhost:3000/sync/logs
```

Run the sync twice; the second run should report unchanged records instead of creating duplicates.

## Live Setup Flow

1. Request and receive Google Business Profile API access for your Google Cloud project.
2. Enable the required Business Profile APIs in Google Cloud, including Google My Business API, My Business Account Management API, and My Business Business Information API.
3. Configure OAuth consent and obtain credentials with the `business.manage` scope.
4. Get a refresh token for offline scheduled sync.
5. Start the app and call `GET /google-business/accounts`.
6. Pick the account, then call `GET /google-business/locations?accountId=accounts/{accountId}`.
7. Set `RESTAURANT_NAME`, `GOOGLE_ACCOUNT_ID`, and `GOOGLE_LOCATION_ID`.
8. Run `POST /sync/google-reviews` once manually, then leave `REVIEW_SYNC_ENABLED=true` for scheduled sync.

## API

- `GET /google-business/accounts`
- `GET /google-business/locations?accountId=accounts/{accountId}`
- `POST /restaurants`
- `POST /restaurants/configured`
- `GET /restaurants`
- `POST /sync/google-reviews`
- `GET /sync/logs`
- `GET /restaurants/:restaurantId/reviews`

## Project Setup

```bash
npm install
```

## Run

```bash
npm run start
npm run start:dev
```

## Verify

```bash
npm test
npm run test:e2e
npm run build
npm run lint
```
