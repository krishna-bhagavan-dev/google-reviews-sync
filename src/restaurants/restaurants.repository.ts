import { Injectable } from '@nestjs/common';
import { SqliteDatabaseService } from '../database/sqlite-database.service';
import { ConfigureRestaurantInput, Restaurant } from './restaurants.types';

interface RestaurantRow {
  id: number;
  name: string;
  google_account_id: string;
  google_location_id: string;
  google_location_name: string;
  created_at: string;
  updated_at: string;
}

@Injectable()
export class RestaurantsRepository {
  constructor(private readonly database: SqliteDatabaseService) {}

  ensureConfigured(input: ConfigureRestaurantInput): Restaurant {
    const accountId = normalizeId(input.accountId, 'accounts/');
    const locationId = normalizeId(input.locationId, 'locations/');
    const googleLocationName = `accounts/${accountId}/locations/${locationId}`;
    const existing = this.findByGoogleLocation(accountId, locationId);
    const now = new Date().toISOString();

    if (existing) {
      if (
        existing.name !== input.name ||
        existing.googleLocationName !== googleLocationName
      ) {
        this.database.connection
          .prepare(
            `
              UPDATE restaurants
              SET name = ?, google_location_name = ?, updated_at = ?
              WHERE id = ?
            `,
          )
          .run(input.name, googleLocationName, now, existing.id);
      }

      return this.findById(existing.id);
    }

    const result = this.database.connection
      .prepare(
        `
          INSERT INTO restaurants (
            name,
            google_account_id,
            google_location_id,
            google_location_name,
            created_at,
            updated_at
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `,
      )
      .run(input.name, accountId, locationId, googleLocationName, now, now);

    return this.findById(Number(result.lastInsertRowid));
  }

  findById(id: number): Restaurant {
    const row = this.database.connection
      .prepare('SELECT * FROM restaurants WHERE id = ?')
      .get(id) as RestaurantRow | undefined;

    if (!row) {
      throw new Error(`Restaurant ${id} was not found`);
    }

    return mapRestaurantRow(row);
  }

  findByGoogleLocation(
    accountId: string,
    locationId: string,
  ): Restaurant | null {
    const row = this.database.connection
      .prepare(
        `
          SELECT * FROM restaurants
          WHERE google_account_id = ? AND google_location_id = ?
        `,
      )
      .get(
        normalizeId(accountId, 'accounts/'),
        normalizeId(locationId, 'locations/'),
      ) as RestaurantRow | undefined;

    return row ? mapRestaurantRow(row) : null;
  }

  findAll(): Restaurant[] {
    const rows = this.database.connection
      .prepare('SELECT * FROM restaurants ORDER BY name ASC')
      .all() as unknown as RestaurantRow[];

    return rows.map(mapRestaurantRow);
  }
}

function mapRestaurantRow(row: RestaurantRow): Restaurant {
  return {
    id: row.id,
    name: row.name,
    googleAccountId: row.google_account_id,
    googleLocationId: row.google_location_id,
    googleLocationName: row.google_location_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeId(value: string, prefix: string): string {
  return value.startsWith(prefix) ? value.slice(prefix.length) : value;
}
