# FocusBoard

FocusBoard is a minimal, responsive task manager and focus timer designed to keep you organized and in flow. It combines fast task capture, rich filtering, and a Pomodoro-style timer that persists across refreshes — all in your browser using local storage.

## Quickstart

```bash
npm install
npm run dev
```

The development server runs on [http://localhost:3000](http://localhost:3000).

## Tech overview

- **Framework**: [Next.js 14 (App Router)](https://nextjs.org/) with TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) and shadcn/ui components on top of Radix primitives
- **State & persistence**: Custom React hooks backed by `localStorage`
- **Animation**: [Framer Motion](https://www.framer.com/motion/) for subtle UI transitions
- **Icons**: [lucide-react](https://lucide.dev/)

### Project structure

```
app/              # Next.js entrypoints and global styles
components/       # UI components grouped by feature (layout, tasks, timer, settings)
hooks/            # Reusable hooks (local storage, timer, hotkeys)
lib/              # Utilities for IDs, date formatting, helpers
types/            # Shared TypeScript types for tasks, timer, settings
```

## Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `N`      | Open the new task dialog |
| `/`      | Focus the task search input |
| `Space`  | Start/Pause the focus timer |
| `Esc`    | Close dialogs and sheets |

Shortcuts are ignored while typing in inputs to avoid surprises.

## Accessibility & UX notes

- Semantic HTML with ARIA labels where needed for buttons, dialogs, and interactive controls.
- Focus-visible styles and sufficient color contrast (≥ 4.5:1) for both light and dark themes.
- Keyboard navigable: all dialogs, menus, and sheets can be reached without a mouse.
- Motion kept minimal and respects reduced-motion preferences through Framer Motion defaults.
- Responsive layout: adaptive cards and navigation for mobile, tablet, and desktop.

## Exporting & importing data

- Click the cloud icon in the header to open the Import/Export menu.
  - **Export** downloads a JSON snapshot of your tasks.
  - **Import** (same menu) lets you load a previously exported JSON file. Existing tasks with matching IDs are preserved unless overwritten by the imported data.
- Settings, tasks, and timer state are stored locally in your browser. Use *Settings → Reset all data* to clear everything.

Enjoy staying focused!
