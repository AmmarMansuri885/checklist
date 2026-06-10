import type { Task } from '@/types';
import { generateId } from '@/lib/utils/id';
import { toDateString } from '@/lib/utils/dates';
import { saveTask } from '@/lib/db';

export async function seedDemoTasks(): Promise<void> {
  const today = toDateString(new Date());
  const now = new Date().toISOString();

  const demoTasks: Task[] = [
    {
      id: generateId(),
      title: 'Morning meditation',
      type: 'binary',
      target: 1,
      category: 'mind',
      color: '#60A5FA',
      recurrence: { frequency: 'daily', interval: 1, startDate: today },
      archived: false,
      createdAt: now,
      updatedAt: now,
      _syncStatus: 'pending',
    },
    {
      id: generateId(),
      title: 'Study session',
      type: 'quantity',
      target: 30,
      unit: 'mins',
      category: 'learning',
      color: '#FBBF24',
      recurrence: {
        frequency: 'weekly',
        interval: 1,
        weekdays: [1, 2, 3, 4, 5],
        startDate: today,
      },
      archived: false,
      createdAt: now,
      updatedAt: now,
      _syncStatus: 'pending',
    },
    {
      id: generateId(),
      title: 'Water intake',
      type: 'quantity',
      target: 8,
      unit: 'glasses',
      category: 'health',
      color: '#2DD4BF',
      recurrence: { frequency: 'daily', interval: 1, startDate: today },
      archived: false,
      createdAt: now,
      updatedAt: now,
      _syncStatus: 'pending',
    },
    {
      id: generateId(),
      title: 'Project Alpha',
      type: 'progress',
      target: 100,
      category: 'work',
      color: '#A78BFA',
      recurrence: { frequency: 'daily', interval: 1, startDate: today },
      archived: false,
      createdAt: now,
      updatedAt: now,
      _syncStatus: 'pending',
    },
    {
      id: generateId(),
      title: 'Exercise',
      type: 'binary',
      target: 1,
      category: 'fitness',
      color: '#34D399',
      recurrence: {
        frequency: 'weekly',
        interval: 1,
        weekdays: [1, 3, 5],
        startDate: today,
      },
      archived: false,
      createdAt: now,
      updatedAt: now,
      _syncStatus: 'pending',
    },
  ];

  for (const task of demoTasks) {
    await saveTask(task);
  }
}
