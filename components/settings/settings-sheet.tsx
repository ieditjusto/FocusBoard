"use client";

import { useState } from "react";
import { Settings } from "@/types/settings";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "next-themes";
import { ConfirmDialog } from "@/components/common/confirm-dialog";

interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: Settings;
  onUpdate: (settings: Settings) => void;
  onResetData: () => void;
}

export function SettingsSheet({ open, onOpenChange, settings, onUpdate, onResetData }: SettingsSheetProps) {
  const { setTheme } = useTheme();
  const [confirmReset, setConfirmReset] = useState(false);

  const handleDurationChange = (key: keyof Settings["timerDurations"], value: number) => {
    onUpdate({
      ...settings,
      timerDurations: {
        ...settings.timerDurations,
        [key]: Math.max(1, value)
      }
    });
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Settings</SheetTitle>
            <SheetDescription>Tune FocusBoard to your workflow.</SheetDescription>
          </SheetHeader>
          <div className="flex flex-1 flex-col gap-6 overflow-y-auto py-6">
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">Appearance</h3>
              <div className="space-y-2">
                <Label htmlFor="theme-mode">Theme</Label>
                <Select
                  value={settings.darkMode}
                  onValueChange={(mode: Settings["darkMode"]) => {
                    onUpdate({ ...settings, darkMode: mode });
                    setTheme(mode);
                  }}
                >
                  <SelectTrigger id="theme-mode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </section>
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">Timer durations (minutes)</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                {(
                  Object.entries(settings.timerDurations) as Array<[
                    keyof Settings["timerDurations"],
                    number
                  ]>
                ).map(([key, value]) => (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={`duration-${key}`}>{key === "focus" ? "Focus" : key === "shortBreak" ? "Short break" : "Long break"}</Label>
                    <Input
                      id={`duration-${key}`}
                      type="number"
                      min={1}
                      value={value}
                      onChange={(event) => handleDurationChange(key, Number(event.target.value))}
                    />
                  </div>
                ))}
              </div>
            </section>
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">Notifications</h3>
              <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2">
                <div>
                  <Label htmlFor="sound-enabled" className="text-sm font-medium">
                    Chime on phase change
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    We'll also try to send a desktop notification when the timer switches.
                  </p>
                </div>
                <Switch
                  id="sound-enabled"
                  checked={settings.soundEnabled}
                  onCheckedChange={(value) => onUpdate({ ...settings, soundEnabled: Boolean(value) })}
                />
              </div>
            </section>
          </div>
          <SheetFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button type="button" variant="destructive" onClick={() => setConfirmReset(true)}>
              Reset all data
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <ConfirmDialog
        open={confirmReset}
        onCancel={() => setConfirmReset(false)}
        onConfirm={onResetData}
        title="Reset FocusBoard?"
        description="This will delete all tasks and settings stored in your browser. This action cannot be undone."
        confirmLabel="Reset"
        destructive
      />
    </>
  );
}
