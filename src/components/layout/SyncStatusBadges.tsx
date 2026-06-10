'use client';

import { useEffect, useState } from 'react';
import { useSyncStore } from '@/stores/syncStore';

/** Renders sync badges only after mount to avoid SSR/client hydration mismatches. */
export function SyncStatusBadges() {
  const [mounted, setMounted] = useState(false);
  const isOnline = useSyncStore((s) => s.isOnline);
  const pendingCount = useSyncStore((s) => s.pendingCount);
  const isSyncing = useSyncStore((s) => s.isSyncing);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <>
      {!isOnline && (
        <span className="text-[10px] px-2 py-1 rounded-md bg-amber-500/10 text-amber-400">
          Offline
        </span>
      )}
      {pendingCount > 0 && (
        <span className="text-[10px] px-2 py-1 rounded-md bg-primary/10 text-primary">
          {isSyncing ? 'Syncing...' : `${pendingCount} pending`}
        </span>
      )}
    </>
  );
}
