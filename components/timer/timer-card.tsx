"use client";

import { useMemo } from "react";
import { TimerPhase } from "@/types/timer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface TimerCardProps {
  phase: TimerPhase;
  isRunning: boolean;
  time: {
    total: number;
    remaining: number;
    progress: number;
  };
  sessionsToday: number;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSkip: () => void;
  onSelectPhase: (phase: TimerPhase) => void;
}

const PHASE_LABELS: Record<TimerPhase, string> = {
  focus: "Focus",
  shortBreak: "Short break",
  longBreak: "Long break"
};

function formatTime(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function TimerCard({
  phase,
  isRunning,
  time,
  sessionsToday,
  onStart,
  onPause,
  onReset,
  onSkip,
  onSelectPhase
}: TimerCardProps) {
  const progressValue = useMemo(() => Math.min(100, Math.max(0, time.progress * 100)), [time.progress]);

  return (
    <Card className="relative overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{PHASE_LABELS[phase]}</span>
          <span className="text-sm font-normal text-muted-foreground">Sessions today: {sessionsToday}</span>
        </CardTitle>
        <CardDescription>Stay present. We'll remember your progress even if you refresh.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="text-5xl font-semibold tabular-nums sm:text-6xl">{formatTime(time.remaining)}</div>
          <div className="flex gap-2">
            {(Object.keys(PHASE_LABELS) as TimerPhase[]).map((key) => (
              <Button
                key={key}
                variant={phase === key ? "default" : "ghost"}
                size="sm"
                onClick={() => onSelectPhase(key)}
                aria-pressed={phase === key}
              >
                {PHASE_LABELS[key]}
              </Button>
            ))}
          </div>
        </div>
        <Progress value={progressValue} aria-label="Timer progress" />
      </CardContent>
      <CardFooter className="flex flex-wrap items-center gap-2">
        <Button onClick={isRunning ? onPause : onStart} className="flex-1 min-w-[120px]">
          {isRunning ? "Pause" : "Start"}
        </Button>
        <Button variant="outline" onClick={onReset} className="flex-1 min-w-[120px]">
          Reset
        </Button>
        <Button variant="ghost" onClick={onSkip} className="flex-1 min-w-[120px]">
          Skip
        </Button>
      </CardFooter>
    </Card>
  );
}
