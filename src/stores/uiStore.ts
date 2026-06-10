import { create } from 'zustand';

type View = 'calendar' | 'tasks' | 'insights' | 'settings';

interface UIStore {
  activeView: View;
  isDailySheetOpen: boolean;
  isTaskFormOpen: boolean;
  editingTaskId: string | null;

  setActiveView: (view: View) => void;
  openDailySheet: () => void;
  closeDailySheet: () => void;
  openTaskForm: (taskId?: string) => void;
  closeTaskForm: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  activeView: 'calendar',
  isDailySheetOpen: false,
  isTaskFormOpen: false,
  editingTaskId: null,

  setActiveView: (view) => set({ activeView: view }),
  openDailySheet: () => set({ isDailySheetOpen: true }),
  closeDailySheet: () => set({ isDailySheetOpen: false }),
  openTaskForm: (taskId) => set({ isTaskFormOpen: true, editingTaskId: taskId ?? null }),
  closeTaskForm: () => set({ isTaskFormOpen: false, editingTaskId: null }),
}));
