'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTaskStore } from '@/stores/taskStore';
import { useUIStore } from '@/stores/uiStore';
import { CATEGORIES, type TaskType, type RecurrenceFrequency } from '@/types';
import { describeRecurrence } from '@/lib/recurrence';
import { toDateString } from '@/lib/utils/dates';

const TASK_TYPES: { value: TaskType; label: string; desc: string }[] = [
  { value: 'binary', label: 'Binary', desc: 'Done or not done' },
  { value: 'quantity', label: 'Quantity', desc: 'Track amounts' },
  { value: 'progress', label: 'Progress', desc: 'Percentage based' },
];

const FREQUENCIES: { value: RecurrenceFrequency; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'alternate', label: 'Every other day' },
  { value: 'interval', label: 'Every X days' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

const WEEKDAYS = [
  { value: 0, label: 'S' },
  { value: 1, label: 'M' },
  { value: 2, label: 'T' },
  { value: 3, label: 'W' },
  { value: 4, label: 'T' },
  { value: 5, label: 'F' },
  { value: 6, label: 'S' },
];

export function TaskForm() {
  const createTask = useTaskStore((s) => s.createTask);
  const closeTaskForm = useUIStore((s) => s.closeTaskForm);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<TaskType>('binary');
  const [target, setTarget] = useState(1);
  const [unit, setUnit] = useState('');
  const [category, setCategory] = useState('personal');
  const [frequency, setFrequency] = useState<RecurrenceFrequency>('daily');
  const [interval, setInterval] = useState(1);
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [monthDay, setMonthDay] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await createTask({
      title: title.trim(),
      type,
      target: type === 'binary' ? 1 : type === 'progress' ? 100 : target,
      unit: type === 'quantity' ? unit || undefined : undefined,
      category,
      recurrence: {
        frequency,
        interval,
        weekdays: frequency === 'weekly' && weekdays.length > 0 ? weekdays : undefined,
        monthDay: frequency === 'monthly' ? monthDay : undefined,
        startDate: toDateString(new Date()),
      },
    });

    closeTaskForm();
  };

  const toggleWeekday = (day: number) => {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="text-sm text-muted mb-2 block">Task name</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What do you want to track?"
          className="w-full px-4 py-3 rounded-xl bg-surface-elevated border border-border focus:border-primary/50 outline-none transition-colors text-foreground placeholder:text-muted/50"
          autoFocus
        />
      </div>

      <div>
        <label className="text-sm text-muted mb-2 block">Type</label>
        <div className="grid grid-cols-3 gap-2">
          {TASK_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setType(t.value)}
              className={`p-3 rounded-xl border text-left transition-all ${
                type === t.value
                  ? 'border-primary/50 bg-primary/10'
                  : 'border-border bg-surface-elevated hover:border-border-strong'
              }`}
            >
              <p className="text-sm font-medium">{t.label}</p>
              <p className="text-xs text-muted mt-0.5">{t.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {type === 'quantity' && (
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-sm text-muted mb-2 block">Goal</label>
            <input
              type="number"
              value={target}
              onChange={(e) => setTarget(Number(e.target.value) || 1)}
              min={1}
              className="w-full px-4 py-3 rounded-xl bg-surface-elevated border border-border focus:border-primary/50 outline-none"
            />
          </div>
          <div className="flex-1">
            <label className="text-sm text-muted mb-2 block">Unit</label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="mins, pages..."
              className="w-full px-4 py-3 rounded-xl bg-surface-elevated border border-border focus:border-primary/50 outline-none placeholder:text-muted/50"
            />
          </div>
        </div>
      )}

      <div>
        <label className="text-sm text-muted mb-2 block">Category</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                category === cat.id
                  ? 'ring-1 ring-offset-1 ring-offset-background'
                  : 'opacity-60 hover:opacity-100'
              }`}
              style={{
                background: `${cat.color}20`,
                color: cat.color,
                ...(category === cat.id ? { outline: `1px solid ${cat.color}40` } : {}),
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm text-muted mb-2 block">Recurrence</label>
        <div className="flex flex-wrap gap-2 mb-3">
          {FREQUENCIES.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFrequency(f.value)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                frequency === f.value
                  ? 'bg-primary/15 text-primary border border-primary/30'
                  : 'bg-surface-elevated border border-border text-muted hover:text-foreground'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {(frequency === 'interval' || frequency === 'custom') && (
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm text-muted">Every</span>
            <input
              type="number"
              value={interval}
              onChange={(e) => setInterval(Number(e.target.value) || 1)}
              min={1}
              className="w-16 px-3 py-2 rounded-lg bg-surface-elevated border border-border text-center outline-none"
            />
            <span className="text-sm text-muted">days</span>
          </div>
        )}

        {frequency === 'weekly' && (
          <div className="flex gap-1.5 mb-3">
            {WEEKDAYS.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => toggleWeekday(d.value)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                  weekdays.includes(d.value)
                    ? 'bg-primary text-background'
                    : 'bg-surface-elevated border border-border text-muted'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        )}

        {frequency === 'monthly' && (
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm text-muted">Day</span>
            <input
              type="number"
              value={monthDay}
              onChange={(e) => setMonthDay(Number(e.target.value) || 1)}
              min={1}
              max={31}
              className="w-16 px-3 py-2 rounded-lg bg-surface-elevated border border-border text-center outline-none"
            />
            <span className="text-sm text-muted">of each month</span>
          </div>
        )}

        <p className="text-xs text-muted">
          {describeRecurrence({
            frequency,
            interval,
            weekdays: weekdays.length > 0 ? weekdays : undefined,
            monthDay: frequency === 'monthly' ? monthDay : undefined,
            startDate: toDateString(new Date()),
          })}
        </p>
      </div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={!title.trim()}
        className="w-full py-3.5 rounded-xl bg-primary text-background font-semibold disabled:opacity-40 transition-opacity"
        style={{ boxShadow: '0 0 20px rgba(45, 212, 191, 0.25)' }}
      >
        Create Task
      </motion.button>
    </form>
  );
}
