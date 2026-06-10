'use client';

import { motion } from 'framer-motion';
import type { TaskOccurrence } from '@/types';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatProgressLabel } from '@/lib/progress';

interface TaskCardProps {
  occurrence: TaskOccurrence;
  onUpdate: (value: number) => void;
  onToggle?: () => void;
}

export function TaskCard({ occurrence, onUpdate, onToggle }: TaskCardProps) {
  const { task, completionRatio, status } = occurrence;
  const value = occurrence.log?.completedValue ?? 0;

  if (task.type === 'binary') {
    return (
      <motion.button
        layout
        whileTap={{ scale: 0.98 }}
        onClick={onToggle}
        className="w-full flex items-center gap-4 p-4 rounded-2xl bg-surface-elevated border border-border hover:border-border-strong transition-all text-left"
      >
        <div
          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
            value >= 1
              ? 'bg-primary border-primary'
              : 'border-muted/30 hover:border-primary/50'
          }`}
        >
          {value >= 1 && (
            <motion.svg
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
            >
              <path d="M3 7L6 10L11 4" stroke="#0B0F1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </motion.svg>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`font-medium truncate ${value >= 1 ? 'text-muted line-through' : ''}`}>
            {task.title}
          </p>
          <p className="text-xs text-muted mt-0.5">{task.category}</p>
        </div>
        <div
          className="w-2 h-2 rounded-full shrink-0"
          style={{ background: task.color }}
        />
      </motion.button>
    );
  }

  if (task.type === 'quantity') {
    return (
      <motion.div
        layout
        className="p-4 rounded-2xl bg-surface-elevated border border-border"
      >
        <div className="flex items-center gap-3 mb-3">
          <ProgressRing progress={completionRatio} size={36} color={task.color} />
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{task.title}</p>
            <p className="text-xs text-muted mt-0.5">
              {formatProgressLabel(task, value)}
            </p>
          </div>
        </div>
        <ProgressBar progress={completionRatio} status={status} color={task.color} />
        <div className="flex items-center gap-2 mt-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onUpdate(Math.max(0, value - 1))}
            className="w-8 h-8 rounded-lg bg-surface-hover flex items-center justify-center text-muted hover:text-foreground"
          >
            −
          </motion.button>
          <input
            type="number"
            value={value}
            onChange={(e) => onUpdate(Number(e.target.value) || 0)}
            className="flex-1 text-center bg-transparent text-lg font-semibold outline-none"
            min={0}
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onUpdate(value + 1)}
            className="w-8 h-8 rounded-lg bg-surface-hover flex items-center justify-center text-muted hover:text-foreground"
          >
            +
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onUpdate(task.target)}
            className="px-3 h-8 rounded-lg bg-primary/10 text-primary text-xs font-medium"
          >
            Goal
          </motion.button>
        </div>
      </motion.div>
    );
  }

  // Progress type
  return (
    <motion.div
      layout
      className="p-4 rounded-2xl bg-surface-elevated border border-border"
    >
      <div className="flex items-center gap-3 mb-3">
        <ProgressRing progress={completionRatio} size={36} color={task.color} />
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{task.title}</p>
          <p className="text-xs text-muted mt-0.5">{Math.round(value)}%</p>
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onUpdate(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, ${task.color} ${value}%, rgba(148,163,184,0.1) ${value}%)`,
        }}
      />
    </motion.div>
  );
}
