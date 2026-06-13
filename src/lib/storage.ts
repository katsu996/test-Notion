"use client";

import { AppState, createInitialState } from "./types";

const STORAGE_KEY = "notion-clone-state";

export function loadState(): AppState {
  if (typeof window === "undefined") return createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.pages || !parsed.currentPageId) return createInitialState();
    const pageIds = Object.keys(parsed.pages);
    if (!pageIds.includes(parsed.currentPageId)) {
      parsed.currentPageId = pageIds[0];
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // quota exceeded etc.
  }
}

export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importState(json: string): AppState | null {
  try {
    const parsed = JSON.parse(json) as AppState;
    if (!parsed.pages || typeof parsed.currentPageId !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearState(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
