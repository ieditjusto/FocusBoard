"use client";

import { motion } from "framer-motion";
import { Edit3, Trash2 } from "lucide-react";
import { Task } from "@/types/task";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

interface TaskItemProps {
  task: Task;
  selected: boolean;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onSelect: (task: Task, selected: boolean) => void;
}

const priorityStyles: Record<Task["priority"], string> = {
  low: "bg-emerald-500/10 text-emerald-500",
  medium: "bg-amber-500/10 text-amber-500",
  high: "bg-rose-500/10 text-rose-500"
};

export function TaskItem({ task, selected, onToggleComplete, onEdit, onDelete, onSelect }: TaskItemProps) {
  const isOverdue = task.dueDate ? new Date(task.dueDate) < new Date() && !task.completed : false;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card/50 p-4 shadow-sm transition hover:border-primary/50",
        task.completed && "opacity-60"
      )}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={task.completed}
          onCheckedChange={() => onToggleComplete(task)}
          aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
          className="mt-1"
        />
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-start gap-2">
            <button
              type="button"
              className={cn(
                "text-left text-base font-semibold transition hover:text-primary",
                task.completed && "line-through"
              )}
              onClick={() => onToggleComplete(task)}
            >
              {task.title}
            </button>
            <Badge className={cn("uppercase", priorityStyles[task.priority])}>{task.priority}</Badge>
            {task.dueDate && (
              <Badge
                variant="outline"
                className={cn(isOverdue ? "border-rose-500 text-rose-500" : "")}
              >
                {isOverdue ? "Overdue" : "Due"}: {formatDate(task.dueDate)}
              </Badge>
            )}
          </div>
          {task.notes && <p className="text-sm text-muted-foreground">{task.notes}</p>}
          {task.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {task.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  #{tag}
                </Badge>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>Created {formatDate(task.createdAt)}</span>
            {task.completed && task.completedAt ? <span>Completed {formatDate(task.completedAt)}</span> : null}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Checkbox
            checked={selected}
            onCheckedChange={(value) => onSelect(task, Boolean(value))}
            aria-label={`Select ${task.title}`}
          />
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>
              <Edit3 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(task)}
              aria-label={`Delete ${task.title}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
