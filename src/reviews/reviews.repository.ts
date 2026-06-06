import { Injectable } from '@nestjs/common';
import { SqliteDatabaseService } from '../database/sqlite-database.service';
import { ReviewInput, ReviewUpsertResult, StoredReview } from './reviews.types';

interface ReviewRow {
  id: number;
  restaurant_id: number;
  google_review_id: string;
  google_review_name: string;
  rating: number;
  review_text: string;
  author_name: string;
  author_photo_url: string | null;
  author_is_anonymous: number;
  review_date: string;
  last_updated_date: string;
  raw_json: string;
  synced_at: string;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class ReviewsRepository {
  constructor(private readonly database: SqliteDatabaseService) {}

  upsert(input: ReviewInput): ReviewUpsertResult {
    const existing = this.findByGoogleReviewId(
      input.restaurantId,
      input.googleReviewId,
    );
    const now = new Date().toISOString();
    const rawJson = JSON.stringify(input.rawJson);

    if (!existing) {
      this.database.connection
        .prepare(
          `
            INSERT INTO reviews (
              restaurant_id,
              google_review_id,
              google_review_name,
              rating,
              review_text,
              author_name,
              author_photo_url,
              author_is_anonymous,
              review_date,
              last_updated_date,
              raw_json,
              synced_at,
              created_at,
              updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
        )
        .run(
          input.restaurantId,
          input.googleReviewId,
          input.googleReviewName,
          input.rating,
          input.reviewText,
          input.authorName,
          input.authorPhotoUrl,
          input.authorIsAnonymous ? 1 : 0,
          input.reviewDate,
          input.lastUpdatedDate,
          rawJson,
          now,
          now,
          now,
        );

      return 'created';
    }

    if (!hasReviewChanged(existing, input, rawJson)) {
      this.database.connection
        .prepare('UPDATE reviews SET synced_at = ? WHERE id = ?')
        .run(now, existing.id);
      return 'unchanged';
    }

    this.database.connection
      .prepare(
        `
          UPDATE reviews
          SET
            google_review_name = ?,
            rating = ?,
            review_text = ?,
            author_name = ?,
            author_photo_url = ?,
            author_is_anonymous = ?,
            review_date = ?,
            last_updated_date = ?,
            raw_json = ?,
            synced_at = ?,
            updated_at = ?
          WHERE id = ?
        `,
      )
      .run(
        input.googleReviewName,
        input.rating,
        input.reviewText,
        input.authorName,
        input.authorPhotoUrl,
        input.authorIsAnonymous ? 1 : 0,
        input.reviewDate,
        input.lastUpdatedDate,
        rawJson,
        now,
        now,
        existing.id,
      );

    return 'updated';
  }

  findByRestaurantId(restaurantId: number): StoredReview[] {
    const rows = this.database.connection
      .prepare(
        `
          SELECT * FROM reviews
          WHERE restaurant_id = ?
          ORDER BY last_updated_date DESC, id DESC
        `,
      )
      .all(restaurantId) as unknown as ReviewRow[];

    return rows.map(mapReviewRow);
  }

  private findByGoogleReviewId(
    restaurantId: number,
    googleReviewId: string,
  ): StoredReview | null {
    const row = this.database.connection
      .prepare(
        `
          SELECT * FROM reviews
          WHERE restaurant_id = ? AND google_review_id = ?
        `,
      )
      .get(restaurantId, googleReviewId) as ReviewRow | undefined;

    return row ? mapReviewRow(row) : null;
  }
}

function hasReviewChanged(
  existing: StoredReview,
  input: ReviewInput,
  rawJson: string,
): boolean {
  return (
    existing.googleReviewName !== input.googleReviewName ||
    existing.rating !== input.rating ||
    existing.reviewText !== input.reviewText ||
    existing.authorName !== input.authorName ||
    existing.authorPhotoUrl !== input.authorPhotoUrl ||
    existing.authorIsAnonymous !== input.authorIsAnonymous ||
    existing.reviewDate !== input.reviewDate ||
    existing.lastUpdatedDate !== input.lastUpdatedDate ||
    JSON.stringify(existing.rawJson) !== rawJson
  );
}

function mapReviewRow(row: ReviewRow): StoredReview {
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    googleReviewId: row.google_review_id,
    googleReviewName: row.google_review_name,
    rating: row.rating,
    reviewText: row.review_text,
    authorName: row.author_name,
    authorPhotoUrl: row.author_photo_url,
    authorIsAnonymous: row.author_is_anonymous === 1,
    reviewDate: row.review_date,
    lastUpdatedDate: row.last_updated_date,
    rawJson: JSON.parse(row.raw_json) as Record<string, unknown>,
    syncedAt: row.synced_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
