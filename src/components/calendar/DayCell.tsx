'use client';

import { motion } from 'framer-motion';
import { format } from '@/lib/utils/dates';
import { getIntensityColor } from '@/lib/progress';

interface DayCellProps {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  intensity: number;
  taskCount: number;
  onClick: () => void;
}

export function DayCell({
  date,
  isCurrentMonth,
  isToday,
  intensity,
  taskCount,
  onClick,
}: DayCellProps) {
  const dayNum = format(date, 'd');
  const bgColor = intensity > 0 ? getIntensityColor(intensity) : undefined;

  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      className={`
        relative aspect-square rounded-xl flex flex-col items-center justify-center
        transition-colors cursor-pointer
        ${isCurrentMonth ? 'text-foreground' : 'text-muted/40'}
        ${isToday ? 'ring-1 ring-primary/50' : ''}
        hover:bg-surface-hover
      `}
      style={{
        background: bgColor ?? (isToday ? 'rgba(45, 212, 191, 0.05)' : undefined),
      }}
    >
      <span className={`text-sm font-medium ${isToday ? 'text-primary' : ''}`}>
        {dayNum}
      </span>

      {taskCount > 0 && (
        <div className="absolute bottom-1.5 flex gap-0.5">
          {Array.from({ length: Math.min(taskCount, 3) }).map((_, i) => (
            <div
              key={i}
              className="w-1 h-1 rounded-full"
              style={{
                background: intensity > 0 ? '#2DD4BF' : 'rgba(148, 163, 184, 0.3)',
                opacity: 1 - i * 0.25,
              }}
            />
          ))}
        </div>
      )}
    </motion.button>
  );
}
