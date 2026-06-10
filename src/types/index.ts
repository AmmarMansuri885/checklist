export type TaskType = 'binary' | 'quantity' | 'progress';

export type CompletionStatus = 'missed' | 'partial' | 'completed' | 'exceeded' | 'pending';

export type RecurrenceFrequency =
  | 'daily'
  | 'alternate'
  | 'interval'
  | 'weekly'
  | 'monthly'
  | 'custom';

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  /** Every N days/weeks/months */
  interval: number;
  /** 0=Sun … 6=Sat for weekly */
  weekdays?: number[];
  /** Day of month (1-31) for monthly */
  monthDay?: number;
  startDate: string;
  endDate?: string;
  /** ISO dates to skip */
  exceptions?: string[];
}

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  target: number;
  unit?: string;
  category: string;
  color: string;
  recurrence: RecurrenceRule;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  /** Sync metadata */
  _syncStatus: SyncStatus;
  _deleted?: boolean;
}

export interface DailyLog {
  id: string;
  taskId: string;
  date: string;
  completedValue: number;
  status: CompletionStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
  _syncStatus: SyncStatus;
  _deleted?: boolean;
}

export type SyncStatus = 'synced' | 'pending' | 'conflict';

export interface SyncMeta {
  id: string;
  lastPullAt: string;
  lastPushAt: string;
  deviceId: string;
}

export interface DaySummary {
  date: string;
  tasks: TaskOccurrence[];
  completionRatio: number;
  intensity: number;
}

export interface TaskOccurrence {
  task: Task;
  log?: DailyLog;
  isScheduled: boolean;
  completionRatio: number;
  status: CompletionStatus;
}

export interface HeatmapCell {
  date: string;
  intensity: number;
  ratio: number;
  status: CompletionStatus;
}

export interface MomentumScore {
  score: number;
  trend: 'rising' | 'stable' | 'declining';
  recentDays: number;
}

export interface AnalyticsSummary {
  momentum: MomentumScore;
  streak: number;
  completionRate: number;
  totalTrackedTime: number;
  categoryBalance: Record<string, number>;
  consistency: number;
}

export const CATEGORIES = [
  { id: 'health', label: 'Health', color: '#2DD4BF' },
  { id: 'mind', label: 'Mind', color: '#60A5FA' },
  { id: 'work', label: 'Work', color: '#A78BFA' },
  { id: 'personal', label: 'Personal', color: '#F472B6' },
  { id: 'fitness', label: 'Fitness', color: '#34D399' },
  { id: 'learning', label: 'Learning', color: '#FBBF24' },
] as const;

export const DEFAULT_RECURRENCE: RecurrenceRule = {
  frequency: 'daily',
  interval: 1,
  startDate: new Date().toISOString().split('T')[0],
};
