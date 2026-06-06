export type SyncLogStatus = 'running' | 'success' | 'failed';

export interface SyncLog {
  id: number;
  restaurantId: number;
  startedAt: string;
  finishedAt: string | null;
  status: SyncLogStatus;
  recordsProcessed: number;
  recordsCreated: number;
  recordsUpdated: number;
  failureMessage: string | null;
}

export interface ReviewSyncResult {
  restaurantId: number;
  recordsProcessed: number;
  recordsCreated: number;
  recordsUpdated: number;
  recordsUnchanged: number;
}
