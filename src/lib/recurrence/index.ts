import { addDays, differenceInCalendarDays, getDate, getDay } from 'date-fns';
import type { RecurrenceRule } from '@/types';
import { parseDate, toDateString } from '@/lib/utils/dates';

export function occursOnDate(rule: RecurrenceRule, dateStr: string): boolean {
  const date = parseDate(dateStr);
  const start = parseDate(rule.startDate);

  if (date < start) return false;
  if (rule.endDate && date > parseDate(rule.endDate)) return false;
  if (rule.exceptions?.includes(dateStr)) return false;

  const daysSinceStart = differenceInCalendarDays(date, start);

  switch (rule.frequency) {
    case 'daily':
      return true;

    case 'alternate':
      return daysSinceStart % 2 === 0;

    case 'interval':
      return daysSinceStart % rule.interval === 0;

    case 'weekly': {
      const weekday = getDay(date);
      if (rule.weekdays && rule.weekdays.length > 0) {
        return rule.weekdays.includes(weekday);
      }
      const weeksSinceStart = Math.floor(daysSinceStart / 7);
      return weeksSinceStart % rule.interval === 0 && getDay(date) === getDay(start);
    }

    case 'monthly': {
      const targetDay = rule.monthDay ?? getDate(start);
      if (getDate(date) !== targetDay) return false;
      const monthsDiff =
        (date.getFullYear() - start.getFullYear()) * 12 +
        (date.getMonth() - start.getMonth());
      return monthsDiff % rule.interval === 0;
    }

    case 'custom':
      return daysSinceStart % rule.interval === 0;

    default:
      return false;
  }
}

export function getOccurrencesInRange(
  rule: RecurrenceRule,
  rangeStart: string,
  rangeEnd: string,
): string[] {
  const dates: string[] = [];
  let current = parseDate(rangeStart);
  const end = parseDate(rangeEnd);
  const ruleStart = parseDate(rule.startDate);

  if (current < ruleStart) current = ruleStart;

  while (current <= end) {
    const dateStr = toDateString(current);
    if (occursOnDate(rule, dateStr)) {
      dates.push(dateStr);
    }
    current = addDays(current, 1);
  }

  return dates;
}

export function describeRecurrence(rule: RecurrenceRule): string {
  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  switch (rule.frequency) {
    case 'daily':
      return 'Every day';
    case 'alternate':
      return 'Every other day';
    case 'interval':
      return `Every ${rule.interval} days`;
    case 'weekly':
      if (rule.weekdays && rule.weekdays.length > 0) {
        return rule.weekdays.map((d) => weekdayNames[d]).join(', ');
      }
      return rule.interval === 1 ? 'Weekly' : `Every ${rule.interval} weeks`;
    case 'monthly':
      return rule.monthDay
        ? `Monthly on the ${rule.monthDay}${ordinal(rule.monthDay)}`
        : `Every ${rule.interval} month(s)`;
    case 'custom':
      return `Every ${rule.interval} days`;
    default:
      return 'Custom';
  }
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}
