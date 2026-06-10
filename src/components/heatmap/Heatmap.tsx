'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { Task } from '@/types';
import { buildHeatmap } from '@/lib/analytics';
import { useTaskStore } from '@/stores/taskStore';
import { addDays, toDateString } from '@/lib/utils/dates';

interface HeatmapProps {
  task?: Task;
  weeks?: number;
  title?: string;
}

export function Heatmap({ task, weeks = 20, title }: HeatmapProps) {
  const tasks = useTaskStore((s) => s.tasks);
  const logs = useTaskStore((s) => s.logs);

  const cells = useMemo(() => {
    const end = toDateString(new Date());
    const start = toDateString(addDays(new Date(), -(weeks * 7)));

    if (task) {
      const taskLogs = logs.filter((l) => l.taskId === task.id);
      return buildHeatmap(task, taskLogs, start, end);
    }

    // Aggregate heatmap across all tasks
    const allCells: { date: string; intensity: number }[] = [];
    const dateMap = new Map<string, number[]>();

    for (const t of tasks) {
      const taskLogs = logs.filter((l) => l.taskId === t.id);
      const heatCells = buildHeatmap(t, taskLogs, start, end);
      for (const cell of heatCells) {
        const existing = dateMap.get(cell.date) ?? [];
        existing.push(cell.intensity);
        dateMap.set(cell.date, existing);
      }
    }

    for (const [date, intensities] of dateMap) {
      const avg = intensities.reduce((a, b) => a + b, 0) / intensities.length;
      allCells.push({ date, intensity: Math.round(avg) });
    }

    return allCells.sort((a, b) => a.date.localeCompare(b.date));
  }, [task, tasks, logs, weeks]);

  // Group into weeks (columns)
  const columns = useMemo(() => {
    const cols: { date: string; intensity: number }[][] = [];
    let currentCol: { date: string; intensity: number }[] = [];

    for (const cell of cells) {
      const day = new Date(cell.date).getDay();
      if (day === 0 && currentCol.length > 0) {
        cols.push(currentCol);
        currentCol = [];
      }
      currentCol.push(cell);
    }
    if (currentCol.length > 0) cols.push(currentCol);

    return cols.slice(-weeks);
  }, [cells, weeks]);

  return (
    <div>
      {title && <h3 className="text-sm font-medium text-muted mb-3">{title}</h3>}
      <div className="flex gap-[3px] overflow-x-auto pb-2">
        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-[3px]">
            {col.map((cell) => (
              <motion.div
                key={cell.date}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: ci * 0.01 }}
                className={`w-[11px] h-[11px] rounded-[2px] heat-${cell.intensity}`}
                title={`${cell.date}: intensity ${cell.intensity}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 mt-2 justify-end">
        <span className="text-[10px] text-muted mr-1">Less</span>
        {[0, 1, 2, 3, 4, 5, 6].map((level) => (
          <div key={level} className={`w-[9px] h-[9px] rounded-[2px] heat-${level}`} />
        ))}
        <span className="text-[10px] text-muted ml-1">More</span>
      </div>
    </div>
  );
}
