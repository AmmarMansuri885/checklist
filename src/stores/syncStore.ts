import { create } from 'zustand';
import { getSyncState, type SyncState } from '@/lib/sync/engine';

export const useSyncStore = create<SyncState>(() => getSyncState());
