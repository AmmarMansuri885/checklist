'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTaskStore } from '@/stores/taskStore';
import { computeAnalytics } from '@/lib/analytics';
import { toDateString, addDays } from '@/lib/utils/dates';
import { Heatmap } from '@/components/heatmap/Heatmap';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { CATEGORIES } from '@/types';

export function InsightsPanel() {
  const tasks = useTaskStore((s) => s.tasks);
  const logs = useTaskStore((s) => s.logs);

  const analytics = useMemo(() => {
    const end = toDateString(new Date());
    const start = toDateString(addDays(new Date(), -30));
    return computeAnalytics(tasks, logs, start, end);
  }, [tasks, logs]);

  const momentumColor =
    analytics.momentum.trend === 'rising'
      ? '#2DD4BF'
      : analytics.momentum.trend === 'declining'
        ? '#F472B6'
        : '#60A5FA';

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-semibold">Insights</h2>

      {/* Momentum card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-2xl bg-surface-elevated border border-border relative overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(circle at 80% 20%, ${momentumColor}20, transparent 60%)`,
          }}
        />
        <div className="relative flex items-center gap-5">
          <ProgressRing
            progress={analytics.momentum.score / 100}
            size={72}
            strokeWidth={5}
            color={momentumColor}
          />
          <div>
            <p className="text-sm text-muted">Momentum</p>
            <p className="text-3xl font-bold mt-0.5" style={{ color: momentumColor }}>
              {analytics.momentum.score}
            </p>
            <p className="text-xs text-muted mt-1 capitalize">
              {analytics.momentum.trend} · last 30 days
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Streak', value: `${analytics.streak}d`, icon: '🔥' },
          { label: 'Completion', value: `${analytics.completionRate}%`, icon: '✓' },
          { label: 'Consistency', value: `${analytics.consistency}%`, icon: '📊' },
          {
            label: 'Tracked',
            value: analytics.totalTrackedTime > 0 ? `${analytics.totalTrackedTime}` : '—',
            icon: '⏱',
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            className="p-4 rounded-2xl bg-surface-elevated border border-border"
          >
            <p className="text-xs text-muted">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Category balance */}
      {Object.keys(analytics.categoryBalance).length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted mb-3">Category Balance</h3>
          <div className="space-y-2">
            {Object.entries(analytics.categoryBalance).map(([cat, pct]) => {
              const category = CATEGORIES.find((c) => c.id === cat);
              return (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-xs text-muted w-20 capitalize">{category?.label ?? cat}</span>
                  <div className="flex-1 h-2 rounded-full bg-surface-hover overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: category?.color ?? '#2DD4BF' }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                    />
                  </div>
                  <span className="text-xs text-muted w-8 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Heatmap */}
      <div className="p-4 rounded-2xl bg-surface-elevated border border-border">
        <Heatmap weeks={16} title="Activity Heatmap" />
      </div>
    </div>
  );
}
