import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocalStorage } from "./use-local-storage";
import { TimerPhase } from "@/types/timer";
import { TimerDurations, TimerState } from "@/types/settings";

const STORAGE_KEY = "focusboard.timer";

const getTodayKey = () => new Date().toISOString().split("T")[0];

const createInitialState = (durations: TimerDurations): TimerState => ({
  phase: "focus",
  isRunning: false,
  remainingMs: durations.focus * 60_000,
  lastUpdated: Date.now(),
  sessionsToday: 0,
  sessionDate: getTodayKey()
});

const nextPhase = (phase: TimerPhase, completedFocusSessions: number): TimerPhase => {
  if (phase === "focus") {
    return completedFocusSessions % 4 === 0 ? "longBreak" : "shortBreak";
  }
  return "focus";
};

const playChime = () => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 1);
  } catch (error) {
    console.warn("Unable to play chime", error);
  }
};

const notifyPhaseChange = async (phase: TimerPhase) => {
  if (typeof window === "undefined") return;
  if (!("Notification" in window)) return;
  if (Notification.permission === "granted") {
    new Notification("FocusBoard", {
      body:
        phase === "focus"
          ? "Back to focus mode. You've got this!"
          : phase === "shortBreak"
            ? "Time for a short breather."
            : "Enjoy a well-earned long break.",
      tag: "focusboard-timer"
    });
  } else if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
};

export function useTimer(durations: TimerDurations, soundEnabled: boolean) {
  const [timerState, setTimerState] = useLocalStorage<TimerState>(
    STORAGE_KEY,
    createInitialState(durations)
  );

  const getDuration = useCallback(
    (phase: TimerPhase) => durations[phase] * 60_000,
    [durations]
  );

  const phaseRef = useRef<TimerPhase>(timerState.phase);

  useEffect(() => {
    const today = getTodayKey();
    setTimerState((prev) => {
      const sessionsToday = prev.sessionDate === today ? prev.sessionsToday : 0;
      const updated: TimerState = {
        ...prev,
        sessionDate: today,
        sessionsToday
      };
      if (!prev.isRunning) {
        const targetDuration = getDuration(prev.phase);
        if (Math.abs(prev.remainingMs - targetDuration) > 1000) {
          updated.remainingMs = targetDuration;
        }
      }
      return updated;
    });
  }, [getDuration, setTimerState]);

  useEffect(() => {
    if (!timerState.isRunning) return;

    const interval = window.setInterval(() => {
      setTimerState((prev) => {
        const now = Date.now();
        const elapsed = now - prev.lastUpdated;
        const remaining = prev.remainingMs - elapsed;
        if (remaining <= 0) {
          const today = getTodayKey();
          const isSameDay = prev.sessionDate === today;
          const completedFocusSessions =
            (isSameDay ? prev.sessionsToday : 0) + (prev.phase === "focus" ? 1 : 0);
          const newPhase = nextPhase(prev.phase, completedFocusSessions);
          return {
            ...prev,
            phase: newPhase,
            remainingMs: getDuration(newPhase),
            isRunning: false,
            lastUpdated: now,
            sessionsToday: completedFocusSessions,
            sessionDate: today
          };
        }
        return {
          ...prev,
          remainingMs,
          lastUpdated: now
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timerState.isRunning, setTimerState, getDuration]);

  useEffect(() => {
    if (phaseRef.current !== timerState.phase) {
      if (soundEnabled) {
        playChime();
      }
      notifyPhaseChange(timerState.phase);
      phaseRef.current = timerState.phase;
    }
  }, [timerState.phase, soundEnabled]);

  const start = useCallback(() => {
    setTimerState((prev) => ({
      ...prev,
      isRunning: true,
      lastUpdated: Date.now()
    }));
  }, [setTimerState]);

  const pause = useCallback(() => {
    setTimerState((prev) => ({
      ...prev,
      isRunning: false,
      remainingMs: Math.max(prev.remainingMs - (Date.now() - prev.lastUpdated), 0),
      lastUpdated: Date.now()
    }));
  }, [setTimerState]);

  const reset = useCallback(() => {
    setTimerState((prev) => ({
      ...prev,
      isRunning: false,
      remainingMs: getDuration(prev.phase),
      lastUpdated: Date.now()
    }));
  }, [setTimerState, getDuration]);

  const skip = useCallback(() => {
    setTimerState((prev) => {
      const today = getTodayKey();
      const sessions = prev.phase === "focus" && prev.sessionDate === today
        ? prev.sessionsToday + 1
        : prev.sessionsToday;
      const next = nextPhase(prev.phase, sessions);
      return {
        ...prev,
        phase: next,
        remainingMs: getDuration(next),
        isRunning: false,
        lastUpdated: Date.now(),
        sessionsToday: sessions,
        sessionDate: today
      };
    });
  }, [setTimerState, getDuration]);

  const setPhase = useCallback(
    (phase: TimerPhase) => {
      setTimerState((prev) => ({
        ...prev,
        phase,
        remainingMs: getDuration(phase),
        isRunning: false,
        lastUpdated: Date.now()
      }));
    },
    [setTimerState, getDuration]
  );

  const time = useMemo(() => {
    const total = getDuration(timerState.phase);
    return {
      total,
      remaining: Math.max(timerState.remainingMs, 0),
      progress: Math.min(1, Math.max(0, 1 - timerState.remainingMs / total))
    };
  }, [timerState.phase, timerState.remainingMs, getDuration]);

  return {
    phase: timerState.phase,
    isRunning: timerState.isRunning,
    remainingMs: Math.max(timerState.remainingMs, 0),
    sessionsToday: timerState.sessionsToday,
    start,
    pause,
    reset,
    skip,
    setPhase,
    time
  };
}
