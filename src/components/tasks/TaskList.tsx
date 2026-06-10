'use client';

import { motion } from 'framer-motion';
import { useTaskStore } from '@/stores/taskStore';
import { useUIStore } from '@/stores/uiStore';
import { describeRecurrence } from '@/lib/recurrence';

export function TaskList() {
  const tasks = useTaskStore((s) => s.tasks);
  const openTaskForm = useUIStore((s) => s.openTaskForm);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Your Tasks</h2>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => openTaskForm()}
          className="px-4 py-2 rounded-xl bg-primary/10 text-primary text-sm font-medium hover:bg-primary/15 transition-colors"
        >
          + New Task
        </motion.button>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="text-primary">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="text-muted">No tasks yet</p>
          <p className="text-sm text-muted/60 mt-1">Create your first recurring task</p>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => openTaskForm()}
            className="mt-4 px-6 py-2.5 rounded-xl bg-primary text-background text-sm font-medium"
          >
            Get Started
          </motion.button>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4 p-4 rounded-2xl bg-surface-elevated border border-border hover:border-border-strong transition-all cursor-pointer"
              onClick={() => openTaskForm(task.id)}
            >
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ background: task.color, boxShadow: `0 0 8px ${task.color}40` }}
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{task.title}</p>
                <p className="text-xs text-muted mt-0.5">
                  {describeRecurrence(task.recurrence)} · {task.category}
                </p>
              </div>
              <span className="text-xs text-muted capitalize px-2 py-1 rounded-md bg-surface-hover">
                {task.type}
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
