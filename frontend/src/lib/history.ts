import { HISTORY_STORAGE_KEY, MAX_HISTORY_ITEMS } from "./constants";
import type { HistoryItem } from "./types";

export function getHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToHistory(item: HistoryItem): void {
  const history = getHistory();
  history.unshift(item);
  if (history.length > MAX_HISTORY_ITEMS) history.pop();
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_STORAGE_KEY);
}
