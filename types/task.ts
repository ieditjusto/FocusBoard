export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  dueDate?: string | null;
  priority: Priority;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  completed: boolean;
  completedAt?: string | null;
}

export interface TaskFilters {
  search: string;
  tag: string | null;
  priority: Priority | "all";
  due: "all" | "today" | "week";
  sort: "created" | "due" | "priority";
  showCompleted: boolean;
}
