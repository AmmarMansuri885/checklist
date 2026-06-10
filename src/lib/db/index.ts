import Dexie, { type Table } from 'dexie';
import type { Task, DailyLog, SyncMeta } from '@/types';

export class PulseDatabase extends Dexie {
  tasks!: Table<Task, string>;
  dailyLogs!: Table<DailyLog, string>;
  syncMeta!: Table<SyncMeta, string>;

  constructor() {
    super('PulseDB');
    this.version(1).stores({
      tasks: 'id, category, updatedAt, _syncStatus',
      dailyLogs: 'id, taskId, date, [taskId+date], updatedAt, _syncStatus',
      syncMeta: 'id',
    });
  }
}

export const db = new PulseDatabase();

// ─── Task operations ───────────────────────────────────────────

export async function getAllTasks(): Promise<Task[]> {
  return db.tasks.filter((t) => !t._deleted && !t.archived).toArray();
}

export async function getTaskById(id: string): Promise<Task | undefined> {
  const task = await db.tasks.get(id);
  return task?._deleted ? undefined : task;
}

export async function saveTask(task: Task): Promise<void> {
  await db.tasks.put(task);
}

export async function deleteTask(id: string): Promise<void> {
  const task = await db.tasks.get(id);
  if (task) {
    await db.tasks.put({ ...task, _deleted: true, _syncStatus: 'pending', updatedAt: new Date().toISOString() });
  }
}

// ─── Daily log operations ──────────────────────────────────────

export async function getLogsForDate(date: string): Promise<DailyLog[]> {
  return db.dailyLogs.filter((l) => l.date === date && !l._deleted).toArray();
}

export async function getLogsForTask(taskId: string): Promise<DailyLog[]> {
  return db.dailyLogs.filter((l) => l.taskId === taskId && !l._deleted).toArray();
}

export async function getLogsInRange(startDate: string, endDate: string): Promise<DailyLog[]> {
  return db.dailyLogs
    .filter((l) => l.date >= startDate && l.date <= endDate && !l._deleted)
    .toArray();
}

export async function getLogForTaskDate(taskId: string, date: string): Promise<DailyLog | undefined> {
  const log = await db.dailyLogs.where('[taskId+date]').equals([taskId, date]).first();
  return log?._deleted ? undefined : log;
}

export async function saveDailyLog(log: DailyLog): Promise<void> {
  await db.dailyLogs.put(log);
}

export async function getPendingSyncItems(): Promise<{ tasks: Task[]; logs: DailyLog[] }> {
  const tasks = await db.tasks.filter((t) => t._syncStatus === 'pending').toArray();
  const logs = await db.dailyLogs.filter((l) => l._syncStatus === 'pending').toArray();
  return { tasks, logs };
}

export async function getSyncMeta(): Promise<SyncMeta | undefined> {
  return db.syncMeta.get('default');
}

export async function saveSyncMeta(meta: SyncMeta): Promise<void> {
  await db.syncMeta.put(meta);
}
