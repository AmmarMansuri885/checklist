'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useUIStore } from '@/stores/uiStore';
import { useTaskStore } from '@/stores/taskStore';
import { Calendar } from '@/components/calendar/Calendar';
import { TaskList } from '@/components/tasks/TaskList';
import { InsightsPanel } from '@/components/analytics/InsightsPanel';
import { DailyView } from '@/components/tasks/DailyView';
import { TaskForm } from '@/components/tasks/TaskForm';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useAppInit } from '@/hooks/useAppInit';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';
import { SyncStatusBadges } from '@/components/layout/SyncStatusBadges';

const NAV_ITEMS = [
  {
    id: 'calendar' as const,
    label: 'Calendar',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="18" rx="3" stroke="currentColor" strokeWidth={active ? 2 : 1.5} />
        <path d="M3 9H21" stroke="currentColor" strokeWidth={active ? 2 : 1.5} />
        <path d="M8 2V5M16 2V5" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'tasks' as const,
    label: 'Tasks',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M9 11L12 14L22 4" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M21 12V19C21 20.1 20.1 21 19 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H16" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'insights' as const,
    label: 'Insights',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M18 20V10M12 20V4M6 20V14" stroke="currentColor" strokeWidth={active ? 2 : 1.5} strokeLinecap="round"/>
      </svg>
    ),
  },
];

export function AppShell() {
  useAppInit();

  const isLoading = useTaskStore((s) => s.isLoading);
  const activeView = useUIStore((s) => s.activeView);
  const setActiveView = useUIStore((s) => s.setActiveView);
  const isDailySheetOpen = useUIStore((s) => s.isDailySheetOpen);
  const closeDailySheet = useUIStore((s) => s.closeDailySheet);
  const isTaskFormOpen = useUIStore((s) => s.isTaskFormOpen);
  const closeTaskForm = useUIStore((s) => s.closeTaskForm);
  const openTaskForm = useUIStore((s) => s.openTaskForm);

  return (
    <div className="app-gradient min-h-screen flex flex-col">
      <ServiceWorkerRegister />
      {/* Header */}
      <header className="sticky top-0 z-30 glass">
        <div className="max-w-2xl mx-auto px-5 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight">
              Pulse
            </h1>
            <p className="text-[11px] text-muted -mt-0.5">Personal rhythm tracker</p>
          </div>
          <div className="flex items-center gap-3">
            <SyncStatusBadges />
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => openTaskForm()}
              className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center"
              aria-label="Add task"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-5 py-6 pb-28">
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          </div>
        ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            {activeView === 'calendar' && <Calendar />}
            {activeView === 'tasks' && <TaskList />}
            {activeView === 'insights' && <InsightsPanel />}
          </motion.div>
        </AnimatePresence>
        )}
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 glass safe-bottom">
        <div className="max-w-2xl mx-auto flex items-center justify-around py-2 px-4">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.9 }}
                onClick={() => setActiveView(item.id)}
                className={`flex flex-col items-center gap-1 py-2 px-6 rounded-xl transition-colors ${
                  active ? 'text-primary' : 'text-muted hover:text-foreground'
                }`}
              >
                {item.icon(active)}
                <span className="text-[10px] font-medium">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </nav>

      {/* Daily sheet */}
      <BottomSheet
        isOpen={isDailySheetOpen}
        onClose={closeDailySheet}
        title="Daily Tasks"
      >
        <DailyView />
      </BottomSheet>

      {/* Task form sheet */}
      <BottomSheet
        isOpen={isTaskFormOpen}
        onClose={closeTaskForm}
        title="New Task"
      >
        <TaskForm />
      </BottomSheet>
    </div>
  );
}
