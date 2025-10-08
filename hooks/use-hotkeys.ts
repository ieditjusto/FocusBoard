import { useEffect } from "react";

interface Hotkey {
  keys: string[];
  callback: (event: KeyboardEvent) => void;
}

export function useHotkeys(hotkeys: Hotkey[], enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const handler = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      const target = event.target as HTMLElement;
      const isEditable =
        target &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      hotkeys.forEach((hotkey) => {
        if (hotkey.keys.includes(event.key.toLowerCase())) {
          if (isEditable && event.key !== "Escape") {
            return;
          }
          hotkey.callback(event);
        }
      });
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [hotkeys, enabled]);
}
