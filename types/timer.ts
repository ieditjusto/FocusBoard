export type TimerPhase = "focus" | "shortBreak" | "longBreak";

export interface TimerConfig {
  durations: Record<TimerPhase, number>;
}
