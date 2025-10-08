"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TodayDashboardProps {
  sessionsToday: number;
  dueToday: number;
  completedToday: number;
  highPriority: number;
}

export function TodayDashboard({ sessionsToday, dueToday, completedToday, highPriority }: TodayDashboardProps) {
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Today</CardTitle>
        <CardDescription>Quick snapshot of what needs attention.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-sm">
          <span>Pomodoro sessions</span>
          <Badge variant="secondary">{sessionsToday}</Badge>
        </div>
        <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-sm">
          <span>Due today</span>
          <Badge variant="secondary">{dueToday}</Badge>
        </div>
        <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-sm">
          <span>Completed today</span>
          <Badge variant="secondary">{completedToday}</Badge>
        </div>
        <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-sm">
          <span>High priority open</span>
          <Badge variant="secondary">{highPriority}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
