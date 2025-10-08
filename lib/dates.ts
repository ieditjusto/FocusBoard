import { format, isSameDay, isSameWeek, parseISO } from "date-fns";

export function formatDate(date?: string | null) {
  if (!date) return "No due date";
  const parsed = typeof date === "string" ? parseISO(date) : date;
  return format(parsed, "MMM d, yyyy");
}

export function isDueToday(date?: string | null) {
  if (!date) return false;
  const parsed = parseISO(date);
  return isSameDay(parsed, new Date());
}

export function isDueThisWeek(date?: string | null) {
  if (!date) return false;
  const parsed = parseISO(date);
  return isSameWeek(parsed, new Date(), { weekStartsOn: 1 });
}

export function toISODate(date: Date) {
  return date.toISOString();
}
