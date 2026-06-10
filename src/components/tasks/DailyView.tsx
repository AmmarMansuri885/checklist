'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTaskStore } from '@/stores/taskStore';
import { computeDaySummary } from '@/lib/calendar/summaries';
import { formatDayLabel, parseDate } from '@/lib/utils/dates';
import { TaskCard } from './TaskCard';
import { ProgressRing } from '@/components/ui/ProgressRing';

export function DailyView() {
  const tasks = useTaskStore((s) => s.tasks);
  const logs = useTaskStore((s) => s.logs);
  const selectedDate = useTaskStore((s) => s.selectedDate);
  const updateProgress = useTaskStore((s) => s.updateProgress);
  const toggleBinary = useTaskStore((s) => s.toggleBinary);

  const summary = useMemo(
    () => (selectedDate ? computeDaySummary(tasks, logs, selectedDate) : null),
    [tasks, logs, selectedDate],
  );

  if (!selectedDate || !summary) return null;
  const dateLabel = formatDayLabel(parseDate(selectedDate));

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <ProgressRing progress={summary.completionRatio} size={52} strokeWidth={4} />
        <div>
          <h3 className="text-lg font-semibold">{dateLabel}</h3>
          <p className="text-sm text-muted">
            {summary.tasks.length} task{summary.tasks.length !== 1 ? 's' : ''} scheduled
            {summary.completionRatio > 0 && (
              <> · {Math.round(summary.completionRatio * 100)}% complete</>
            )}
          </p>
        </div>
      </div>

      {summary.tasks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted">No tasks scheduled for this day</p>
          <p className="text-sm text-muted/60 mt-1">Create a recurring task to get started</p>
        </div>
      ) : (
        <motion.div className="space-y-3" layout>
          {summary.tasks.map((occurrence) => (
            <TaskCard
              key={occurrence.task.id}
              occurrence={occurrence}
              onUpdate={(value) => updateProgress(occurrence.task.id, selectedDate, value)}
              onToggle={() => toggleBinary(occurrence.task.id, selectedDate)}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}
