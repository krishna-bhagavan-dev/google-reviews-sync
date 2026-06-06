import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { DatabaseSync } from 'node:sqlite';
import { dirname } from 'node:path';
import { mkdirSync } from 'node:fs';

@Injectable()
export class SqliteDatabaseService implements OnModuleDestroy {
  private database?: DatabaseSync;

  constructor(private readonly databasePath: string) {}

  initialize(): void {
    if (this.database) {
      return;
    }

    if (this.databasePath !== ':memory:') {
      mkdirSync(dirname(this.databasePath), { recursive: true });
    }

    this.database = new DatabaseSync(this.databasePath);
    this.database.exec('PRAGMA foreign_keys = ON');
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS restaurants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        google_account_id TEXT NOT NULL,
        google_location_id TEXT NOT NULL,
        google_location_name TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE (google_account_id, google_location_id)
      );

      CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        restaurant_id INTEGER NOT NULL,
        google_review_id TEXT NOT NULL,
        google_review_name TEXT NOT NULL,
        rating INTEGER NOT NULL,
        review_text TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_photo_url TEXT,
        author_is_anonymous INTEGER NOT NULL,
        review_date TEXT NOT NULL,
        last_updated_date TEXT NOT NULL,
        raw_json TEXT NOT NULL,
        synced_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE (restaurant_id, google_review_id),
        FOREIGN KEY (restaurant_id) REFERENCES restaurants (id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS sync_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        restaurant_id INTEGER NOT NULL,
        started_at TEXT NOT NULL,
        finished_at TEXT,
        status TEXT NOT NULL CHECK (status IN ('running', 'success', 'failed')),
        records_processed INTEGER NOT NULL DEFAULT 0,
        records_created INTEGER NOT NULL DEFAULT 0,
        records_updated INTEGER NOT NULL DEFAULT 0,
        failure_message TEXT,
        FOREIGN KEY (restaurant_id) REFERENCES restaurants (id) ON DELETE CASCADE
      );
    `);
  }

  get connection(): DatabaseSync {
    if (!this.database) {
      throw new Error('SQLite database has not been initialized');
    }

    return this.database;
  }

  close(): void {
    this.database?.close();
    this.database = undefined;
  }

  onModuleDestroy(): void {
    this.close();
  }
}
