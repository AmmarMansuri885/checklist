import type { Task, DailyLog, CompletionStatus } from '@/types';

export function computeStatus(
  task: Task,
  completedValue: number,
): CompletionStatus {
  if (task.type === 'binary') {
    if (completedValue >= 1) return 'completed';
    return completedValue > 0 ? 'partial' : 'pending';
  }

  const ratio = task.target > 0 ? completedValue / task.target : 0;

  if (ratio >= 1.5) return 'exceeded';
  if (ratio >= 1) return 'completed';
  if (ratio > 0) return 'partial';
  return 'pending';
}

export function computeRatio(task: Task, completedValue: number): number {
  if (task.type === 'binary') {
    return completedValue >= 1 ? 1 : completedValue;
  }
  if (task.target <= 0) return 0;
  return Math.min(completedValue / task.target, 2);
}

export function computeIntensity(ratio: number): number {
  if (ratio <= 0) return 0;
  if (ratio < 0.25) return 1;
  if (ratio < 0.5) return 2;
  if (ratio < 0.75) return 3;
  if (ratio < 1) return 4;
  if (ratio < 1.5) return 5;
  return 6;
}

export function getStatusColor(status: CompletionStatus): string {
  switch (status) {
    case 'completed':
      return '#2DD4BF';
    case 'exceeded':
      return '#34D399';
    case 'partial':
      return '#60A5FA';
    case 'missed':
      return '#475569';
    case 'pending':
      return '#334155';
  }
}

export function getIntensityColor(intensity: number): string {
  const colors = [
    'rgba(45, 212, 191, 0)',
    'rgba(45, 212, 191, 0.15)',
    'rgba(45, 212, 191, 0.3)',
    'rgba(45, 212, 191, 0.45)',
    'rgba(45, 212, 191, 0.6)',
    'rgba(45, 212, 191, 0.8)',
    'rgba(45, 212, 191, 1)',
  ];
  return colors[Math.min(intensity, colors.length - 1)];
}

export function resolveLogStatus(
  task: Task,
  log: DailyLog | undefined,
  isPast: boolean,
): CompletionStatus {
  if (!log || log.completedValue === 0) {
    return isPast ? 'missed' : 'pending';
  }
  return log.status;
}

export function formatProgressLabel(task: Task, value: number): string {
  if (task.type === 'binary') return value >= 1 ? 'Done' : 'Not done';
  if (task.type === 'progress') return `${Math.round(value)}%`;
  return `${value}${task.unit ? ` ${task.unit}` : ''} / ${task.target}${task.unit ? ` ${task.unit}` : ''}`;
}
