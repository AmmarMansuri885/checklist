import { addDays, differenceInCalendarDays } from 'date-fns';
import type { Task, DailyLog, AnalyticsSummary, HeatmapCell, MomentumScore } from '@/types';
import { occursOnDate } from '@/lib/recurrence';
import { computeRatio, computeIntensity, resolveLogStatus } from '@/lib/progress';
import { parseDate, toDateString } from '@/lib/utils/dates';

export function buildHeatmap(
  task: Task,
  logs: DailyLog[],
  startDate: string,
  endDate: string,
): HeatmapCell[] {
  const logMap = new Map(logs.map((l) => [l.date, l]));
  const cells: HeatmapCell[] = [];
  let current = parseDate(startDate);
  const end = parseDate(endDate);
  const today = toDateString(new Date());

  while (current <= end) {
    const dateStr = toDateString(current);
    if (occursOnDate(task.recurrence, dateStr)) {
      const log = logMap.get(dateStr);
      const ratio = log ? computeRatio(task, log.completedValue) : 0;
      const isPast = dateStr < today;
      cells.push({
        date: dateStr,
        intensity: computeIntensity(ratio),
        ratio,
        status: resolveLogStatus(task, log, isPast),
      });
    }
    current = addDays(current, 1);
  }

  return cells;
}

export function computeMomentum(
  tasks: Task[],
  logs: DailyLog[],
  days: number = 30,
): MomentumScore {
  const today = new Date();
  const logMap = new Map<string, DailyLog[]>();
  for (const log of logs) {
    const existing = logMap.get(log.date) ?? [];
    existing.push(log);
    logMap.set(log.date, existing);
  }

  let score = 50;
  const recentRatios: number[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = toDateString(addDays(today, -i));
    const dayLogs = logMap.get(date) ?? [];
    let dayRatio = 0;
    let scheduled = 0;

    for (const task of tasks) {
      if (!occursOnDate(task.recurrence, date)) continue;
      scheduled++;
      const log = dayLogs.find((l) => l.taskId === task.id);
      dayRatio += log ? computeRatio(task, log.completedValue) : 0;
    }

    if (scheduled > 0) {
      const avg = dayRatio / scheduled;
      recentRatios.push(avg);
      if (avg >= 1) score = Math.min(100, score + 3);
      else if (avg >= 0.5) score = Math.min(100, score + 1);
      else if (avg > 0) score = Math.max(0, score - 0.5);
      else score = Math.max(0, score - 1.5);
    } else {
      score = Math.max(0, score - 0.3);
    }
  }

  const halfLen = Math.floor(recentRatios.length / 2);
  const firstHalf = recentRatios.slice(0, halfLen);
  const secondHalf = recentRatios.slice(halfLen);
  const avgFirst = firstHalf.length ? firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length : 0;
  const avgSecond = secondHalf.length ? secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length : 0;

  let trend: MomentumScore['trend'] = 'stable';
  if (avgSecond - avgFirst > 0.1) trend = 'rising';
  else if (avgFirst - avgSecond > 0.1) trend = 'declining';

  return { score: Math.round(score), trend, recentDays: days };
}

export function computeStreak(tasks: Task[], logs: DailyLog[]): number {
  const today = toDateString(new Date());
  const logMap = new Map(logs.map((l) => [`${l.taskId}:${l.date}`, l]));
  let streak = 0;
  let current = parseDate(today);

  while (true) {
    const dateStr = toDateString(current);
    let hasCompletion = false;
    let hasScheduled = false;

    for (const task of tasks) {
      if (!occursOnDate(task.recurrence, dateStr)) continue;
      hasScheduled = true;
      const log = logMap.get(`${task.id}:${dateStr}`);
      if (log && computeRatio(task, log.completedValue) >= 0.5) {
        hasCompletion = true;
        break;
      }
    }

    if (!hasScheduled) {
      current = addDays(current, -1);
      continue;
    }

    if (!hasCompletion) break;
    streak++;
    current = addDays(current, -1);
  }

  return streak;
}

export function computeAnalytics(
  tasks: Task[],
  logs: DailyLog[],
  rangeStart: string,
  rangeEnd: string,
): AnalyticsSummary {
  const activeTasks = tasks.filter((t) => !t.archived);
  const rangeLogs = logs.filter((l) => l.date >= rangeStart && l.date <= rangeEnd);
  const logMap = new Map(rangeLogs.map((l) => [`${l.taskId}:${l.date}`, l]));

  let totalScheduled = 0;
  let totalCompleted = 0;
  let totalTrackedTime = 0;
  const categoryBalance: Record<string, number> = {};

  let current = parseDate(rangeStart);
  const end = parseDate(rangeEnd);

  while (current <= end) {
    const dateStr = toDateString(current);
    for (const task of activeTasks) {
      if (!occursOnDate(task.recurrence, dateStr)) continue;
      totalScheduled++;
      const log = logMap.get(`${task.id}:${dateStr}`);
      const ratio = log ? computeRatio(task, log.completedValue) : 0;
      if (ratio >= 1) totalCompleted++;
      if (task.type === 'quantity' && log) {
        totalTrackedTime += log.completedValue;
      }
      categoryBalance[task.category] = (categoryBalance[task.category] ?? 0) + ratio;
    }
    current = addDays(current, 1);
  }

  const totalCategory = Object.values(categoryBalance).reduce((a, b) => a + b, 0);
  if (totalCategory > 0) {
    for (const key of Object.keys(categoryBalance)) {
      categoryBalance[key] = Math.round((categoryBalance[key] / totalCategory) * 100);
    }
  }

  const days = differenceInCalendarDays(parseDate(rangeEnd), parseDate(rangeStart)) + 1;
  const activeDays = new Set(rangeLogs.map((l) => l.date)).size;

  return {
    momentum: computeMomentum(activeTasks, logs),
    streak: computeStreak(activeTasks, logs),
    completionRate: totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0,
    totalTrackedTime,
    categoryBalance,
    consistency: days > 0 ? Math.round((activeDays / days) * 100) : 0,
  };
}
