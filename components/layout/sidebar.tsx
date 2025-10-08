"use client";

import { CalendarCheck, ListTodo, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ComponentType } from "react";

interface SidebarProps {
  activeDue: "all" | "today" | "week";
  onSelectDue: (due: "all" | "today" | "week") => void;
  stats: {
    all: number;
    today: number;
    week: number;
    highPriority: number;
  };
}

const NAV_ITEMS: { id: "all" | "today" | "week"; label: string; description: string; icon: ComponentType<any> }[] = [
  { id: "all", label: "All tasks", description: "Everything at a glance", icon: ListTodo },
  { id: "today", label: "Today", description: "Due today", icon: CalendarCheck },
  { id: "week", label: "This week", description: "Focus for the week", icon: Star }
];

export function Sidebar({ activeDue, onSelectDue, stats }: SidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-muted/20 px-4 py-6 lg:block">
      <nav aria-label="Task filters" className="flex flex-col gap-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeDue === item.id;
          const statValue =
            item.id === "today"
              ? stats.today
              : item.id === "week"
                ? stats.week
                : stats.all;
          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              className={cn("h-auto justify-start gap-3 whitespace-normal px-4 py-3 text-left", isActive && "shadow-lg")}
              onClick={() => onSelectDue(item.id)}
              aria-pressed={isActive}
            >
              <Icon className="h-5 w-5" />
              <span>
                <span className="block text-sm font-semibold">{item.label}</span>
                <span className="text-xs text-muted-foreground">{item.description}</span>
              </span>
              <span className="ml-auto rounded-full bg-background/80 px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                {statValue}
              </span>
            </Button>
          );
        })}
      </nav>
      <div className="mt-8 space-y-2 rounded-xl border bg-background/80 p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Highlights</p>
        <p className="text-sm text-foreground">
          <span className="font-semibold">{stats.highPriority}</span> high priority task
          {stats.highPriority === 1 ? "" : "s"} remaining
        </p>
      </div>
    </aside>
  );
}
