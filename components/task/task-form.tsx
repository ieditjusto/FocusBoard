"use client";

import { useEffect, useState } from "react";
import { Task, Priority } from "@/types/task";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface TaskFormValues {
  title: string;
  notes: string;
  dueDate: string;
  priority: Priority;
  tags: string[];
}

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: TaskFormValues) => void;
  task?: Task | null;
  availableTags: string[];
}

const priorityOptions: { label: string; value: Priority }[] = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" }
];

const DEFAULT_FORM: TaskFormValues = {
  title: "",
  notes: "",
  dueDate: "",
  priority: "medium",
  tags: []
};

export function TaskForm({ open, onOpenChange, onSubmit, task, availableTags }: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(DEFAULT_FORM);
  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    if (task) {
      setValues({
        title: task.title,
        notes: task.notes ?? "",
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
        priority: task.priority,
        tags: task.tags ?? []
      });
    } else {
      setValues(DEFAULT_FORM);
    }
    setTagInput("");
  }, [task, open]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!values.title.trim()) return;
    onSubmit({ ...values, title: values.title.trim(), tags: Array.from(new Set(values.tags)) });
    onOpenChange(false);
  };

  const addTag = () => {
    const newTag = tagInput.trim();
    if (!newTag) return;
    setValues((prev) => ({ ...prev, tags: Array.from(new Set([...prev.tags, newTag])) }));
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setValues((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  const handleTagInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag();
    }
  };

  const handleTagSuggestion = (tag: string) => {
    setValues((prev) => ({ ...prev, tags: Array.from(new Set([...prev.tags, tag])) }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="task-form-description">
        <DialogHeader>
          <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
          <DialogDescription id="task-form-description">
            Capture the essentials. Titles are required, everything else is optional.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="task-title">Title</Label>
            <Input
              id="task-title"
              required
              value={values.title}
              onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="What needs your focus?"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="task-due">Due date</Label>
              <Input
                id="task-due"
                type="date"
                value={values.dueDate}
                onChange={(event) => setValues((prev) => ({ ...prev, dueDate: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <div className="flex items-center gap-2">
                {priorityOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setValues((prev) => ({ ...prev, priority: option.value }))}
                    className={cn(
                      "flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      values.priority === option.value
                        ? "border-transparent bg-primary text-primary-foreground shadow"
                        : "border-input bg-background hover:bg-accent hover:text-accent-foreground"
                    )}
                    aria-pressed={values.priority === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="task-notes">Notes</Label>
            <Textarea
              id="task-notes"
              value={values.notes}
              onChange={(event) => setValues((prev) => ({ ...prev, notes: event.target.value }))}
              placeholder="Details, links, or next steps"
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="task-tags">Tags</Label>
            <div className="flex gap-2">
              <Input
                id="task-tags"
                value={tagInput}
                onChange={(event) => setTagInput(event.target.value)}
                onKeyDown={handleTagInputKey}
                placeholder="Type and press Enter"
              />
              <Button type="button" onClick={addTag} className="shrink-0">
                Add
              </Button>
            </div>
            {values.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {values.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="flex items-center gap-1"
                    role="button"
                    aria-label={`Remove tag ${tag}`}
                    onClick={() => removeTag(tag)}
                  >
                    {tag}
                    <span aria-hidden>×</span>
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No tags yet. Use them to group related work.</p>
            )}
            {availableTags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {availableTags
                  .filter((tag) => !values.tags.includes(tag))
                  .slice(0, 6)
                  .map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="rounded-full border border-dashed px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                      onClick={() => handleTagSuggestion(tag)}
                    >
                      + {tag}
                    </button>
                  ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" type="button" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button type="submit" className="w-full sm:w-auto">
              {task ? "Save changes" : "Add task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
