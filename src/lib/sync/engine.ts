import type { Task, DailyLog } from '@/types';
import {
  db,
  getPendingSyncItems,
  saveSyncMeta,
  getSyncMeta,
} from '@/lib/db';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { getDeviceId } from '@/lib/utils/id';

type SyncListener = (status: SyncState) => void;

export interface SyncState {
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  pendingCount: number;
  error: string | null;
}

let listeners: SyncListener[] = [];
let syncState: SyncState = {
  isOnline: true,
  isSyncing: false,
  lastSyncedAt: null,
  pendingCount: 0,
  error: null,
};

function notify() {
  listeners.forEach((fn) => fn({ ...syncState }));
}

export function subscribeSync(listener: SyncListener): () => void {
  listeners.push(listener);
  listener({ ...syncState });
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

export function getSyncState(): SyncState {
  return { ...syncState };
}

async function updatePendingCount() {
  const { tasks, logs } = await getPendingSyncItems();
  syncState.pendingCount = tasks.length + logs.length;
  notify();
}

export async function initSync(): Promise<void> {
  if (typeof window === 'undefined') return;

  syncState.isOnline = navigator.onLine;
  notify();

  window.addEventListener('online', () => {
    syncState.isOnline = true;
    notify();
    pushChanges();
  });

  window.addEventListener('offline', () => {
    syncState.isOnline = false;
    notify();
  });

  await updatePendingCount();

  if (isSupabaseConfigured()) {
    await pullChanges();
    subscribeRealtime();
    setInterval(() => {
      if (syncState.isOnline) pushChanges();
    }, 30000);
  }
}

async function pushChanges(): Promise<void> {
  const client = getSupabase();
  if (!client || !syncState.isOnline || syncState.isSyncing) return;

  syncState.isSyncing = true;
  syncState.error = null;
  notify();

  try {
    const { tasks, logs } = await getPendingSyncItems();

    for (const task of tasks) {
      if (task._deleted) {
        await client.from('tasks').delete().eq('id', task.id);
        await db.tasks.delete(task.id);
      } else {
        const { error } = await client.from('tasks').upsert(toRemoteTask(task));
        if (!error) {
          await db.tasks.update(task.id, { _syncStatus: 'synced' });
        }
      }
    }

    for (const log of logs) {
      if (log._deleted) {
        await client.from('daily_logs').delete().eq('id', log.id);
        await db.dailyLogs.delete(log.id);
      } else {
        const { error } = await client.from('daily_logs').upsert(toRemoteLog(log));
        if (!error) {
          await db.dailyLogs.update(log.id, { _syncStatus: 'synced' });
        }
      }
    }

    const now = new Date().toISOString();
    await saveSyncMeta({
      id: 'default',
      lastPushAt: now,
      lastPullAt: (await getSyncMeta())?.lastPullAt ?? now,
      deviceId: getDeviceId(),
    });

    syncState.lastSyncedAt = now;
    await updatePendingCount();
  } catch (err) {
    syncState.error = err instanceof Error ? err.message : 'Sync failed';
  } finally {
    syncState.isSyncing = false;
    notify();
  }
}

async function pullChanges(): Promise<void> {
  const client = getSupabase();
  if (!client || !syncState.isOnline) return;

  try {
    const meta = await getSyncMeta();
    const since = meta?.lastPullAt;

    let taskQuery = client.from('tasks').select('*');
    let logQuery = client.from('daily_logs').select('*');

    if (since) {
      taskQuery = taskQuery.gt('updated_at', since);
      logQuery = logQuery.gt('updated_at', since);
    }

    const [{ data: remoteTasks }, { data: remoteLogs }] = await Promise.all([
      taskQuery,
      logQuery,
    ]);

    if (remoteTasks) {
      for (const remote of remoteTasks) {
        await mergeRemoteTask(fromRemoteTask(remote));
      }
    }

    if (remoteLogs) {
      for (const remote of remoteLogs) {
        await mergeRemoteLog(fromRemoteLog(remote));
      }
    }

    const now = new Date().toISOString();
    await saveSyncMeta({
      id: 'default',
      lastPullAt: now,
      lastPushAt: meta?.lastPushAt ?? now,
      deviceId: getDeviceId(),
    });

    syncState.lastSyncedAt = now;
    notify();
  } catch (err) {
    syncState.error = err instanceof Error ? err.message : 'Pull failed';
    notify();
  }
}

function subscribeRealtime(): void {
  const client = getSupabase();
  if (!client) return;

  client
    .channel('pulse-sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, async (payload) => {
      if (payload.eventType === 'DELETE') return;
      await mergeRemoteTask(fromRemoteTask(payload.new as Record<string, unknown>));
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'daily_logs' }, async (payload) => {
      if (payload.eventType === 'DELETE') return;
      await mergeRemoteLog(fromRemoteLog(payload.new as Record<string, unknown>));
    })
    .subscribe();
}

async function mergeRemoteTask(remote: Task): Promise<void> {
  const local = await db.tasks.get(remote.id);
  if (!local || new Date(remote.updatedAt) >= new Date(local.updatedAt)) {
    await db.tasks.put({ ...remote, _syncStatus: 'synced' });
  }
}

async function mergeRemoteLog(remote: DailyLog): Promise<void> {
  const local = await db.dailyLogs.get(remote.id);
  if (!local || new Date(remote.updatedAt) >= new Date(local.updatedAt)) {
    await db.dailyLogs.put({ ...remote, _syncStatus: 'synced' });
  }
}

function toRemoteTask(task: Task) {
  return {
    id: task.id,
    title: task.title,
    type: task.type,
    target: task.target,
    unit: task.unit,
    category: task.category,
    color: task.color,
    recurrence: task.recurrence,
    archived: task.archived,
    created_at: task.createdAt,
    updated_at: task.updatedAt,
    user_id: getUserId(),
  };
}

function toRemoteLog(log: DailyLog) {
  return {
    id: log.id,
    task_id: log.taskId,
    date: log.date,
    completed_value: log.completedValue,
    status: log.status,
    note: log.note,
    created_at: log.createdAt,
    updated_at: log.updatedAt,
    user_id: getUserId(),
  };
}

function fromRemoteTask(row: Record<string, unknown>): Task {
  return {
    id: row.id as string,
    title: row.title as string,
    type: row.type as Task['type'],
    target: row.target as number,
    unit: row.unit as string | undefined,
    category: row.category as string,
    color: row.color as string,
    recurrence: row.recurrence as Task['recurrence'],
    archived: row.archived as boolean,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    _syncStatus: 'synced',
  };
}

function fromRemoteLog(row: Record<string, unknown>): DailyLog {
  return {
    id: row.id as string,
    taskId: row.task_id as string,
    date: row.date as string,
    completedValue: row.completed_value as number,
    status: row.status as DailyLog['status'],
    note: row.note as string | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    _syncStatus: 'synced',
  };
}

function getUserId(): string {
  if (typeof window === 'undefined') return 'local';
  return localStorage.getItem('pulse_user_id') ?? 'local';
}

export function setUserId(id: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('pulse_user_id', id);
  }
}

export async function triggerSync(): Promise<void> {
  await updatePendingCount();
  if (syncState.isOnline) {
    await pushChanges();
    await pullChanges();
  }
}
