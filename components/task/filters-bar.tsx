"use client";

import { Filter, Search } from "lucide-react";
import { TaskFilters } from "@/types/task";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useMemo } from "react";

interface FiltersBarProps {
  filters: TaskFilters;
  onFiltersChange: (updates: Partial<TaskFilters>) => void;
  availableTags: string[];
  searchRef: React.RefObject<HTMLInputElement>;
  onClearCompleted: () => void;
  onBulkComplete: () => void;
  hasSelected: boolean;
  hasCompleted: boolean;
}

export function FiltersBar({
  filters,
  onFiltersChange,
  availableTags,
  searchRef,
  onClearCompleted,
  onBulkComplete,
  hasSelected,
  hasCompleted
}: FiltersBarProps) {
  const tagOptions = useMemo(() => ["all", ...availableTags], [availableTags]);

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card/60 p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          <Filter className="h-4 w-4" /> Filters
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => onFiltersChange({ search: "" })}>
            Clear search
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              onFiltersChange({
                search: "",
                tag: null,
                priority: "all",
                due: "all",
                sort: "created",
                showCompleted: false
              })
            }
          >
            Reset filters
          </Button>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            ref={searchRef}
            value={filters.search}
            onChange={(event) => onFiltersChange({ search: event.target.value })}
            placeholder="Search tasks"
            className="pl-9"
            aria-label="Search tasks"
          />
        </div>
        <Select
          value={filters.tag ?? "all"}
          onValueChange={(value) => onFiltersChange({ tag: value === "all" ? null : value })}
        >
          <SelectTrigger aria-label="Filter by tag">
            <SelectValue placeholder="Tag" />
          </SelectTrigger>
          <SelectContent>
            {tagOptions.map((tag) => (
              <SelectItem key={tag} value={tag}>
                {tag === "all" ? "All tags" : tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.priority} onValueChange={(value: TaskFilters["priority"]) => onFiltersChange({ priority: value })}>
          <SelectTrigger aria-label="Filter by priority">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.due} onValueChange={(value: TaskFilters["due"]) => onFiltersChange({ due: value })}>
          <SelectTrigger aria-label="Filter by due date">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any due date</SelectItem>
            <SelectItem value="today">Due today</SelectItem>
            <SelectItem value="week">Due this week</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.sort} onValueChange={(value: TaskFilters["sort"]) => onFiltersChange({ sort: value })}>
          <SelectTrigger aria-label="Sort tasks">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="created">Newest created</SelectItem>
            <SelectItem value="due">Due date</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2">
          <Label htmlFor="show-completed" className="text-sm font-medium">
            Show completed
          </Label>
          <Switch
            id="show-completed"
            checked={filters.showCompleted}
            onCheckedChange={(value) => onFiltersChange({ showCompleted: Boolean(value) })}
          />
        </div>
      </div>
      <Separator />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="default" size="sm" onClick={onBulkComplete} disabled={!hasSelected}>
          Complete selected
        </Button>
        <Button variant="ghost" size="sm" onClick={onClearCompleted} disabled={!hasCompleted}>
          Clear completed
        </Button>
        <p className="text-xs text-muted-foreground">
          Tip: press <kbd className="rounded bg-muted px-1">/</kbd> to jump to search, <kbd className="rounded bg-muted px-1">N</kbd> to
          add a task.
        </p>
      </div>
    </section>
  );
}
