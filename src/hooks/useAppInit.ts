'use client';

import { useEffect } from 'react';
import { useTaskStore } from '@/stores/taskStore';
import { useSyncStore } from '@/stores/syncStore';
import { initSync, subscribeSync } from '@/lib/sync/engine';
import { getAllTasks } from '@/lib/db';
import { seedDemoTasks } from '@/lib/seed';

export function useAppInit() {
  const init = useTaskStore((s) => s.init);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const existing = await getAllTasks();
      if (existing.length === 0) {
        await seedDemoTasks();
      }
      if (!cancelled) await init();
      if (!cancelled) await initSync();
    }

    bootstrap();

    const unsub = subscribeSync((state) => {
      useSyncStore.setState(state);
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [init]);
}
