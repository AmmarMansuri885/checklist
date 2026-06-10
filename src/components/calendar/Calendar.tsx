'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTaskStore } from '@/stores/taskStore';
import { useUIStore } from '@/stores/uiStore';
import { computeMonthSummaries } from '@/lib/calendar/summaries';
import {
  getCalendarDays,
  formatMonthYear,
  isSameMonth,
  isToday,
  toDateString,
  addMonths,
  subMonths,
} from '@/lib/utils/dates';
import { DayCell } from './DayCell';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Calendar() {
  const tasks = useTaskStore((s) => s.tasks);
  const logs = useTaskStore((s) => s.logs);
  const currentMonth = useTaskStore((s) => s.currentMonth);
  const setCurrentMonth = useTaskStore((s) => s.setCurrentMonth);
  const setSelectedDate = useTaskStore((s) => s.setSelectedDate);
  const openDailySheet = useUIStore((s) => s.openDailySheet);

  const monthSummaries = useMemo(
    () => computeMonthSummaries(tasks, logs, currentMonth),
    [tasks, logs, currentMonth],
  );

  const days = getCalendarDays(currentMonth);

  const handleDayClick = (date: Date) => {
    setSelectedDate(toDateString(date));
    openDailySheet();
  };

  return (
    <div className="w-full">
      {/* Month header */}
      <div className="flex items-center justify-between mb-6">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
          aria-label="Previous month"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.button>

        <motion.h2
          key={formatMonthYear(currentMonth)}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xl font-semibold tracking-tight"
        >
          {formatMonthYear(currentMonth)}
        </motion.h2>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-muted hover:text-foreground hover:bg-surface-hover transition-colors"
          aria-label="Next month"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-muted py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <motion.div
        className="grid grid-cols-7 gap-1"
        key={`${currentMonth.getFullYear()}-${currentMonth.getMonth()}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {days.map((date) => {
          const dateStr = toDateString(date);
          const summary = monthSummaries.get(dateStr);
          return (
            <DayCell
              key={dateStr}
              date={date}
              isCurrentMonth={isSameMonth(date, currentMonth)}
              isToday={isToday(date)}
              intensity={summary?.intensity ?? 0}
              taskCount={summary?.count ?? 0}
              onClick={() => handleDayClick(date)}
            />
          );
        })}
      </motion.div>
    </div>
  );
}
