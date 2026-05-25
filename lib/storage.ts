import { CheckInEntry } from "@/types";
import { sampleData } from "./sample-data";
import { format } from "date-fns";

const ENTRIES_KEY = "wellnote_entries";
const ONBOARDED_KEY = "wellnote_onboarded";

export function isOnboarded(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(ONBOARDED_KEY) === "true";
}

export function setOnboarded(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ONBOARDED_KEY, "true");
}

export function loadEntries(): CheckInEntry[] {
  if (typeof window === "undefined") return sampleData;
  try {
    const raw = localStorage.getItem(ENTRIES_KEY);
    if (!raw) {
      const data = [...sampleData];
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(data));
      return data;
    }
    return JSON.parse(raw) as CheckInEntry[];
  } catch {
    return sampleData;
  }
}

export function saveEntry(entry: CheckInEntry): void {
  if (typeof window === "undefined") return;
  const entries = loadEntries();
  const idx = entries.findIndex((e) => e.date === entry.date);
  if (idx >= 0) { entries[idx] = entry; } else { entries.push(entry); }
  entries.sort((a, b) => a.timestamp - b.timestamp);
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
}

export function getTodayEntry(): CheckInEntry | null {
  const today = format(new Date(), "yyyy-MM-dd");
  return loadEntries().find((e) => e.date === today) ?? null;
}

export function getRecentEntries(n: number): CheckInEntry[] {
  return loadEntries().slice(-n);
}
