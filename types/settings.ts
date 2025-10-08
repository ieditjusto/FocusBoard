import { TimerPhase } from "./timer";

export interface TimerDurations {
  focus: number;
  shortBreak: number;
  longBreak: number;
}

export interface Settings {
  darkMode: "light" | "dark" | "system";
  timerDurations: TimerDurations;
  soundEnabled: boolean;
}

export interface TimerState {
  phase: TimerPhase;
  isRunning: boolean;
  remainingMs: number;
  lastUpdated: number;
  sessionsToday: number;
  sessionDate: string;
}
