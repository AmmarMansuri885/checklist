import type { Task, DailyLog, DaySummary, TaskOccurrence } from '@/types';
import { occursOnDate } from '@/lib/recurrence';
import { computeRatio, computeIntensity } from '@/lib/progress';
import { toDateString } from '@/lib/utils/dates';

export function computeDaySummary(
  tasks: Task[],
  logs: DailyLog[],
  date: string,
): DaySummary {
  const dayLogs = logs.filter((l) => l.date === date);
  const logMap = new Map(dayLogs.map((l) => [l.taskId, l]));
  const today = toDateString(new Date());
  const isPast = date < today;

  const occurrences: TaskOccurrence[] = tasks
    .filter((t) => occursOnDate(t.recurrence, date))
    .map((task) => {
      const log = logMap.get(task.id);
      const completedValue = log?.completedValue ?? 0;
      const ratio = computeRatio(task, completedValue);
      return {
        task,
        log,
        isScheduled: true,
        completionRatio: ratio,
        status: log?.status ?? (isPast ? 'missed' : 'pending'),
      };
    });

  const totalRatio = occurrences.reduce((sum, o) => sum + o.completionRatio, 0);
  const completionRatio = occurrences.length > 0 ? totalRatio / occurrences.length : 0;

  return {
    date,
    tasks: occurrences,
    completionRatio,
    intensity: computeIntensity(completionRatio),
  };
}

export function computeMonthSummaries(
  tasks: Task[],
  logs: DailyLog[],
  currentMonth: Date,
): Map<string, { intensity: number; count: number }> {
  const summaries = new Map<string, { intensity: number; count: number }>();

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayLogs = logs.filter((l) => l.date === dateStr);
    const logMap = new Map(dayLogs.map((l) => [l.taskId, l]));

    let totalRatio = 0;
    let count = 0;

    for (const task of tasks) {
      if (!occursOnDate(task.recurrence, dateStr)) continue;
      count++;
      const log = logMap.get(task.id);
      totalRatio += computeRatio(task, log?.completedValue ?? 0);
    }

    if (count > 0) {
      const avg = totalRatio / count;
      summaries.set(dateStr, { intensity: computeIntensity(avg), count });
    }
  }

  return summaries;
}
