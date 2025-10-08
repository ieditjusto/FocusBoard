"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { TodayDashboard } from "@/components/layout/today-dashboard";
import { FiltersBar } from "@/components/task/filters-bar";
import { TaskForm } from "@/components/task/task-form";
import { TaskList } from "@/components/task/task-list";
import { TimerCard } from "@/components/timer/timer-card";
import { SettingsSheet } from "@/components/settings/settings-sheet";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useTimer } from "@/hooks/use-timer";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { generateId } from "@/lib/utils";
import { isDueThisWeek, isDueToday } from "@/lib/dates";
import { Task, TaskFilters } from "@/types/task";
import { Settings } from "@/types/settings";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useTheme } from "next-themes";

const TASKS_STORAGE_KEY = "focusboard.tasks";
const SETTINGS_STORAGE_KEY = "focusboard.settings";

const DEFAULT_SETTINGS: Settings = {
  darkMode: "system",
  timerDurations: {
    focus: 25,
    shortBreak: 5,
    longBreak: 15
  },
  soundEnabled: true
};

const DEFAULT_FILTERS: TaskFilters = {
  search: "",
  tag: null,
  priority: "all",
  due: "all",
  sort: "created",
  showCompleted: false
};

export default function FocusBoardApp() {
  const searchRef = useRef<HTMLInputElement>(null);
  const [tasks, setTasks] = useLocalStorage<Task[]>(TASKS_STORAGE_KEY, []);
  const [settings, setSettings] = useLocalStorage<Settings>(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS);
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [confirmDeleteTask, setConfirmDeleteTask] = useState<Task | null>(null);

  const timer = useTimer(settings.timerDurations, settings.soundEnabled);
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme(settings.darkMode);
  }, [settings.darkMode, setTheme]);

  const openNewTaskForm = useCallback(() => {
    setTaskToEdit(null);
    setIsTaskFormOpen(true);
  }, []);

  const availableTags = useMemo(() => Array.from(new Set(tasks.flatMap((task) => task.tags))), [tasks]);

  const filteredTasks = useMemo(() => {
    let data = [...tasks];
    if (filters.search) {
      data = data.filter((task) => task.title.toLowerCase().includes(filters.search.toLowerCase()));
    }
    if (filters.tag) {
      data = data.filter((task) => task.tags.includes(filters.tag!));
    }
    if (filters.priority !== "all") {
      data = data.filter((task) => task.priority === filters.priority);
    }
    if (filters.due === "today") {
      data = data.filter((task) => isDueToday(task.dueDate));
    }
    if (filters.due === "week") {
      data = data.filter((task) => isDueThisWeek(task.dueDate));
    }
    if (!filters.showCompleted) {
      data = data.filter((task) => !task.completed);
    }

    const priorityRank: Record<string, number> = { high: 0, medium: 1, low: 2 };

    data.sort((a, b) => {
      switch (filters.sort) {
        case "due":
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case "priority":
          return priorityRank[a.priority] - priorityRank[b.priority];
        case "created":
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return data;
  }, [tasks, filters]);

  useEffect(() => {
    setSelectedTaskIds((prev) => {
      const next = new Set<string>();
      tasks.forEach((task) => {
        if (prev.has(task.id)) {
          next.add(task.id);
        }
      });
      if (next.size === prev.size && Array.from(next).every((id) => prev.has(id))) {
        return prev;
      }
      return next;
    });
  }, [tasks]);

  const completedTasks = useMemo(() => tasks.filter((task) => task.completed), [tasks]);

  const stats = useMemo(() => {
    const activeTasks = tasks.filter((task) => !task.completed);
    const completedTodayCount = completedTasks.filter(
      (task) => task.completedAt && isDueToday(task.completedAt)
    ).length;

    return {
      all: activeTasks.length,
      today: activeTasks.filter((task) => isDueToday(task.dueDate)).length,
      week: activeTasks.filter((task) => isDueThisWeek(task.dueDate)).length,
      highPriority: activeTasks.filter((task) => task.priority === "high").length,
      completedToday: completedTodayCount
    };
  }, [tasks, completedTasks]);

  const toggleTaskCompletion = (task: Task) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === task.id
          ? {
              ...item,
              completed: !item.completed,
              completedAt: !item.completed ? new Date().toISOString() : null,
              updatedAt: new Date().toISOString()
            }
          : item
      )
    );
  };

  const handleBulkComplete = () => {
    setTasks((prev) =>
      prev.map((task) =>
        selectedTaskIds.has(task.id)
          ? {
              ...task,
              completed: true,
              completedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          : task
      )
    );
    setSelectedTaskIds(new Set());
  };

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
    setSelectedTaskIds(new Set());
  };

  const handleDeleteTask = (task: Task) => {
    setConfirmDeleteTask(task);
  };

  const confirmDelete = () => {
    if (!confirmDeleteTask) return;
    setTasks((prev) => prev.filter((task) => task.id !== confirmDeleteTask.id));
    setSelectedTaskIds((prev) => {
      const next = new Set(prev);
      next.delete(confirmDeleteTask.id);
      return next;
    });
    setConfirmDeleteTask(null);
  };

  const handleSelectTask = (task: Task, selected: boolean) => {
    setSelectedTaskIds((prev) => {
      const next = new Set(prev);
      if (selected) {
        next.add(task.id);
      } else {
        next.delete(task.id);
      }
      return next;
    });
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedTaskIds(selected ? new Set(filteredTasks.map((task) => task.id)) : new Set());
  };

  const handleSaveTask = (values: { title: string; notes: string; dueDate: string; priority: Task["priority"]; tags: string[] }) => {
    if (taskToEdit) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskToEdit.id
            ? {
                ...task,
                title: values.title,
                notes: values.notes || undefined,
                dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,
                priority: values.priority,
                tags: values.tags,
                updatedAt: new Date().toISOString()
              }
            : task
        )
      );
    } else {
      const newTask: Task = {
        id: generateId("task"),
        title: values.title,
        notes: values.notes || undefined,
        dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,
        priority: values.priority,
        tags: values.tags,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completed: false,
        completedAt: null
      };
      setTasks((prev) => [newTask, ...prev]);
    }
    setTaskToEdit(null);
  };

  const handleImportTasks = (incoming: Task[]) => {
    setTasks((prev) => {
      const incomingIds = new Set(incoming.map((task) => task.id));
      const filteredExisting = prev.filter((task) => !incomingIds.has(task.id));
      return [...incoming, ...filteredExisting];
    });
  };

  const handleResetData = () => {
    setTasks([]);
    setSettings({
      ...DEFAULT_SETTINGS,
      timerDurations: { ...DEFAULT_SETTINGS.timerDurations }
    });
    setSelectedTaskIds(new Set());
    setFilters(DEFAULT_FILTERS);
    timer.setPhase("focus");
    timer.reset();
  };

  const handleThemeChange = (mode: "light" | "dark" | "system") => {
    setSettings((prev) => ({ ...prev, darkMode: mode }));
  };

  const hotkeys = useMemo(
    () => [
      {
        keys: ["/"],
        callback: (event: KeyboardEvent) => {
          event.preventDefault();
          searchRef.current?.focus();
        }
      },
      {
        keys: ["n"],
        callback: (event: KeyboardEvent) => {
          event.preventDefault();
          openNewTaskForm();
        }
      },
      {
        keys: [" "],
        callback: (event: KeyboardEvent) => {
          event.preventDefault();
          if (timer.isRunning) {
            timer.pause();
          } else {
            timer.start();
          }
        }
      }
    ],
    [openNewTaskForm, timer.isRunning, timer.pause, timer.start]
  );

  useHotkeys(hotkeys, true);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header
        onNewTask={openNewTaskForm}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onThemeChange={handleThemeChange}
        onImportTasks={handleImportTasks}
        tasksForExport={tasks}
        rightSlot={
          <Button className="sm:hidden" size="sm" onClick={openNewTaskForm} aria-label="Add task">
            <Plus className="mr-1 h-4 w-4" /> New
          </Button>
        }
      />
      <main className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-4 py-6">
        <Sidebar activeDue={filters.due} onSelectDue={(due) => setFilters((prev) => ({ ...prev, due }))} stats={stats} />
        <div className="flex w-full flex-1 flex-col gap-6">
          <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
            <div className="space-y-6">
              <FiltersBar
                filters={filters}
                onFiltersChange={(updates) => setFilters((prev) => ({ ...prev, ...updates }))}
                availableTags={availableTags}
                searchRef={searchRef}
                onClearCompleted={handleClearCompleted}
                onBulkComplete={handleBulkComplete}
                hasSelected={selectedTaskIds.size > 0}
                hasCompleted={completedTasks.length > 0}
              />
              <TaskList
                tasks={filteredTasks}
                selectedTaskIds={selectedTaskIds}
                onToggleComplete={toggleTaskCompletion}
                onEdit={(task) => {
                  setTaskToEdit(task);
                  setIsTaskFormOpen(true);
                }}
                onDelete={handleDeleteTask}
                onSelect={handleSelectTask}
                onSelectAll={handleSelectAll}
              />
            </div>
            <div className="flex flex-col gap-6">
              <TimerCard
                phase={timer.phase}
                isRunning={timer.isRunning}
                time={timer.time}
                sessionsToday={timer.sessionsToday}
                onStart={timer.start}
                onPause={timer.pause}
                onReset={timer.reset}
                onSkip={timer.skip}
                onSelectPhase={timer.setPhase}
              />
              <TodayDashboard
                sessionsToday={timer.sessionsToday}
                dueToday={stats.today}
                completedToday={stats.completedToday}
                highPriority={stats.highPriority}
              />
            </div>
          </div>
        </div>
      </main>
      <TaskForm
        open={isTaskFormOpen}
        onOpenChange={(open) => {
          setIsTaskFormOpen(open);
          if (!open) setTaskToEdit(null);
        }}
        onSubmit={handleSaveTask}
        task={taskToEdit}
        availableTags={availableTags}
      />
      <SettingsSheet
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        settings={settings}
        onUpdate={setSettings}
        onResetData={handleResetData}
      />
      <ConfirmDialog
        open={Boolean(confirmDeleteTask)}
        onCancel={() => setConfirmDeleteTask(null)}
        onConfirm={confirmDelete}
        title="Delete task?"
        description={confirmDeleteTask ? `This will permanently remove "${confirmDeleteTask.title}".` : undefined}
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
}
