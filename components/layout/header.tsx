"use client";

import { Plus, Settings, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { ImportExport } from "@/components/import-export";
import { ReactNode } from "react";
import { Task } from "@/types/task";

interface HeaderProps {
  onNewTask: () => void;
  onOpenSettings: () => void;
  onThemeChange: (mode: "light" | "dark" | "system") => void;
  onImportTasks: (tasks: Task[]) => void;
  tasksForExport: Task[];
  rightSlot?: ReactNode;
}

export function Header({
  onNewTask,
  onOpenSettings,
  onThemeChange,
  onImportTasks,
  tasksForExport,
  rightSlot
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">FocusBoard</span>
          <span className="hidden text-sm text-muted-foreground sm:inline">Minimal tasks & focus timer</span>
        </div>
        <div className="flex items-center gap-2">
          {rightSlot}
          <Button onClick={onNewTask} className="hidden sm:inline-flex" aria-label="Add task">
            <Plus className="mr-2 h-4 w-4" /> New task
          </Button>
          <ImportExport tasks={tasksForExport} onImport={onImportTasks}>
            <Button variant="ghost" size="icon" aria-label="Import or export tasks">
              <UploadCloud className="h-5 w-5" />
            </Button>
          </ImportExport>
          <ThemeToggle onThemeChange={onThemeChange} />
          <Button variant="ghost" size="icon" onClick={onOpenSettings} aria-label="Open settings">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
