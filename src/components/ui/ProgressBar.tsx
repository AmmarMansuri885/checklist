'use client';

import { motion } from 'framer-motion';
import { getStatusColor } from '@/lib/progress';
import type { CompletionStatus } from '@/types';

interface ProgressBarProps {
  progress: number;
  status?: CompletionStatus;
  color?: string;
  height?: number;
  showGlow?: boolean;
}

export function ProgressBar({
  progress,
  status,
  color,
  height = 4,
  showGlow = true,
}: ProgressBarProps) {
  const barColor = color ?? (status ? getStatusColor(status) : '#2DD4BF');
  const clamped = Math.min(Math.max(progress, 0), 1);

  return (
    <div
      className="w-full rounded-full overflow-hidden"
      style={{ height, background: 'rgba(148, 163, 184, 0.1)' }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{
          background: `linear-gradient(90deg, ${barColor}99, ${barColor})`,
          boxShadow: showGlow ? `0 0 8px ${barColor}40` : undefined,
        }}
        initial={{ width: 0 }}
        animate={{ width: `${clamped * 100}%` }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
