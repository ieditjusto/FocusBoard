"use client";

import { AnimatePresence } from "framer-motion";
import { Task } from "@/types/task";
import { TaskItem } from "./task-item";
import { Checkbox } from "@/components/ui/checkbox";

interface TaskListProps {
  tasks: Task[];
  selectedTaskIds: Set<string>;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onSelect: (task: Task, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
}

export function TaskList({
  tasks,
  selectedTaskIds,
  onToggleComplete,
  onEdit,
  onDelete,
  onSelect,
  onSelectAll
}: TaskListProps) {
  const allSelected = tasks.length > 0 && tasks.every((task) => selectedTaskIds.has(task.id));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-lg border bg-muted/30 px-3 py-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Checkbox
            checked={allSelected}
            onCheckedChange={(value) => onSelectAll(Boolean(value))}
            aria-label="Select all tasks"
          />
          <span>{tasks.length} task{tasks.length === 1 ? "" : "s"} in view</span>
        </div>
      </div>
      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/10 p-10 text-center">
          <p className="text-lg font-semibold">No tasks match these filters.</p>
          <p className="text-sm text-muted-foreground">Try adjusting filters or add something new.</p>
        </div>
      ) : (
        <ul className="grid gap-3" aria-live="polite">
          <AnimatePresence>
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                selected={selectedTaskIds.has(task.id)}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
                onSelect={onSelect}
              />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
