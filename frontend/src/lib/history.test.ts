import { beforeEach, describe, it, expect } from "vitest";
import { addToHistory, clearHistory, getHistory } from "./history";
import { MAX_HISTORY_ITEMS, HISTORY_STORAGE_KEY } from "./constants";
import type { HistoryItem } from "./types";

function item(id: string): HistoryItem {
  return {
    id,
    timestamp: Date.now(),
    originalUrl: `http://x/${id}_original.jpg`,
    resultUrl: `http://x/${id}_result.png`,
    previewUrl: `http://x/${id}_result.png`,
    downloadUrl: `http://x/${id}_result.png`,
    filename: id,
  };
}

describe("history", () => {
  beforeEach(() => localStorage.clear());

  it("starts empty", () => {
    expect(getHistory()).toEqual([]);
  });

  it("puts the newest item first", () => {
    addToHistory(item("a"));
    addToHistory(item("b"));
    expect(getHistory().map((h) => h.id)).toEqual(["b", "a"]);
  });

  it("keeps at most MAX_HISTORY_ITEMS entries and drops the oldest", () => {
    for (let i = 0; i < MAX_HISTORY_ITEMS + 5; i++) addToHistory(item(String(i)));
    const history = getHistory();
    expect(history).toHaveLength(MAX_HISTORY_ITEMS);
    expect(history[0].id).toBe(String(MAX_HISTORY_ITEMS + 4));
  });

  it("clears the history", () => {
    addToHistory(item("a"));
    clearHistory();
    expect(getHistory()).toEqual([]);
  });

  it("returns an empty list when stored data is corrupt", () => {
    localStorage.setItem(HISTORY_STORAGE_KEY, "{not json");
    expect(getHistory()).toEqual([]);
  });
});
