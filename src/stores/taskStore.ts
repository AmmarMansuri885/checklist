import { create } from 'zustand';
import type { Task, DailyLog } from '@/types';
import {
  getAllTasks,
  saveTask,
  deleteTask,
  getLogsForDate,
  getLogsInRange,
  getLogForTaskDate,
  saveDailyLog,
} from '@/lib/db';
import { computeStatus } from '@/lib/progress';
import { generateId } from '@/lib/utils/id';
import { toDateString } from '@/lib/utils/dates';
import { triggerSync } from '@/lib/sync/engine';
import { CATEGORIES, DEFAULT_RECURRENCE, type RecurrenceRule } from '@/types';

interface TaskStore {
  tasks: Task[];
  logs: DailyLog[];
  isLoading: boolean;
  currentMonth: Date;
  selectedDate: string | null;

  init: () => Promise<void>;
  setCurrentMonth: (month: Date) => void;
  setSelectedDate: (date: string | null) => void;

  createTask: (input: CreateTaskInput) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  removeTask: (id: string) => Promise<void>;

  updateProgress: (taskId: string, date: string, value: number) => Promise<void>;
  toggleBinary: (taskId: string, date: string) => Promise<void>;

  loadLogsForRange: (start: string, end: string) => Promise<void>;
}

export interface CreateTaskInput {
  title: string;
  type: Task['type'];
  target?: number;
  unit?: string;
  category?: string;
  color?: string;
  recurrence?: RecurrenceRule;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  logs: [],
  isLoading: true,
  currentMonth: new Date(),
  selectedDate: toDateString(new Date()),

  init: async () => {
    set({ isLoading: true });
    const tasks = await getAllTasks();
    const today = toDateString(new Date());
    const start = new Date();
    start.setMonth(start.getMonth() - 3);
    const logs = await getLogsInRange(toDateString(start), today);
    set({ tasks, logs, isLoading: false });
  },

  setCurrentMonth: (month) => set({ currentMonth: month }),
  setSelectedDate: (date) => set({ selectedDate: date }),

  createTask: async (input) => {
    const now = new Date().toISOString();
    const category = CATEGORIES.find((c) => c.id === input.category) ?? CATEGORIES[3];
    const task: Task = {
      id: generateId(),
      title: input.title,
      type: input.type,
      target: input.target ?? (input.type === 'binary' ? 1 : input.type === 'progress' ? 100 : 1),
      unit: input.unit,
      category: input.category ?? 'personal',
      color: input.color ?? category.color,
      recurrence: input.recurrence ?? { ...DEFAULT_RECURRENCE, startDate: toDateString(new Date()) },
      archived: false,
      createdAt: now,
      updatedAt: now,
      _syncStatus: 'pending',
    };
    await saveTask(task);
    set((s) => ({ tasks: [...s.tasks, task] }));
    triggerSync();
    return task;
  },

  updateTask: async (id, updates) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;
    const updated = { ...task, ...updates, updatedAt: new Date().toISOString(), _syncStatus: 'pending' as const };
    await saveTask(updated);
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? updated : t)) }));
    triggerSync();
  },

  removeTask: async (id) => {
    await deleteTask(id);
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
    triggerSync();
  },

  updateProgress: async (taskId, date, value) => {
    const task = get().tasks.find((t) => t.id === taskId);
    if (!task) return;

    const now = new Date().toISOString();
    const existing = await getLogForTaskDate(taskId, date);
    const status = computeStatus(task, value);

    const log: DailyLog = existing
      ? { ...existing, completedValue: value, status, updatedAt: now, _syncStatus: 'pending' }
      : {
          id: generateId(),
          taskId,
          date,
          completedValue: value,
          status,
          createdAt: now,
          updatedAt: now,
          _syncStatus: 'pending',
        };

    await saveDailyLog(log);
    set((s) => {
      const logs = existing
        ? s.logs.map((l) => (l.id === log.id ? log : l))
        : [...s.logs, log];
      return { logs };
    });
    triggerSync();
  },

  toggleBinary: async (taskId, date) => {
    const existing = await getLogForTaskDate(taskId, date);
    const newValue = existing && existing.completedValue >= 1 ? 0 : 1;
    await get().updateProgress(taskId, date, newValue);
  },

  loadLogsForRange: async (start, end) => {
    const logs = await getLogsInRange(start, end);
    set({ logs });
  },
}));
