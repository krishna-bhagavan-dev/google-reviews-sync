import { Injectable } from '@nestjs/common';
import { SqliteDatabaseService } from '../database/sqlite-database.service';
import { ReviewSyncResult, SyncLog } from './sync-log.types';

interface SyncLogRow {
  id: number;
  restaurant_id: number;
  started_at: string;
  finished_at: string | null;
  status: 'running' | 'success' | 'failed';
  records_processed: number;
  records_created: number;
  records_updated: number;
  failure_message: string | null;
}

@Injectable()
export class SyncLogRepository {
  constructor(private readonly database: SqliteDatabaseService) {}

  createRunning(restaurantId: number): SyncLog {
    const now = new Date().toISOString();
    const result = this.database.connection
      .prepare(
        `
          INSERT INTO sync_logs (
            restaurant_id,
            started_at,
            status,
            records_processed,
            records_created,
            records_updated
          )
          VALUES (?, ?, 'running', 0, 0, 0)
        `,
      )
      .run(restaurantId, now);

    return this.findById(Number(result.lastInsertRowid));
  }

  markSuccess(logId: number, result: ReviewSyncResult): SyncLog {
    this.database.connection
      .prepare(
        `
          UPDATE sync_logs
          SET
            finished_at = ?,
            status = 'success',
            records_processed = ?,
            records_created = ?,
            records_updated = ?,
            failure_message = NULL
          WHERE id = ?
        `,
      )
      .run(
        new Date().toISOString(),
        result.recordsProcessed,
        result.recordsCreated,
        result.recordsUpdated,
        logId,
      );

    return this.findById(logId);
  }

  markFailed(logId: number, failureMessage: string): SyncLog {
    this.database.connection
      .prepare(
        `
          UPDATE sync_logs
          SET finished_at = ?, status = 'failed', failure_message = ?
          WHERE id = ?
        `,
      )
      .run(new Date().toISOString(), failureMessage, logId);

    return this.findById(logId);
  }

  findRecent(limit = 25): SyncLog[] {
    const rows = this.database.connection
      .prepare('SELECT * FROM sync_logs ORDER BY id DESC LIMIT ?')
      .all(limit) as unknown as SyncLogRow[];

    return rows.map(mapSyncLogRow);
  }

  private findById(id: number): SyncLog {
    const row = this.database.connection
      .prepare('SELECT * FROM sync_logs WHERE id = ?')
      .get(id) as SyncLogRow | undefined;

    if (!row) {
      throw new Error(`Sync log ${id} was not found`);
    }

    return mapSyncLogRow(row);
  }
}

function mapSyncLogRow(row: SyncLogRow): SyncLog {
  return {
    id: row.id,
    restaurantId: row.restaurant_id,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    status: row.status,
    recordsProcessed: row.records_processed,
    recordsCreated: row.records_created,
    recordsUpdated: row.records_updated,
    failureMessage: row.failure_message,
  };
}
