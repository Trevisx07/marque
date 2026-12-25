"use client";

import { create, type UseBoundStore, type StoreApi } from "zustand";
import type { PersistStorage } from "zustand/middleware";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface SaveStatusState {
  status: SaveStatus;
  setStatus: (status: SaveStatus) => void;
}

export type SaveStatusStore = UseBoundStore<StoreApi<SaveStatusState>>;

/** Debounced storage plus an escape hatch for write-now moments (printing). */
export type DebouncedStorage<T> = PersistStorage<T> & { flush: () => void };

/**
 * Each builder gets its own tiny status store, kept OUTSIDE the persisted
 * store so the autosave indicator never feeds back into the write cycle.
 */
export function createSaveStatusStore(): SaveStatusStore {
  return create<SaveStatusState>((set) => ({
    status: "idle",
    setStatus: (status) => set({ status }),
  }));
}

/**
 * localStorage with debounced writes, driving the "Saving" and "Saved"
 * indicator. A full disk shows as an error without blocking typing.
 * `flush()` writes immediately; it also runs when the page is hidden, so
 * closing the tab right after typing loses nothing.
 */
export function createDebouncedStorage<T>(
  statusStore: SaveStatusStore,
  debounceMs = 800
): DebouncedStorage<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: { name: string; value: unknown } | null = null;

  const write = () => {
    if (!pending) return;
    const { name, value } = pending;
    pending = null;
    try {
      window.localStorage.setItem(name, JSON.stringify(value));
      statusStore.getState().setStatus("saved");
    } catch {
      statusStore.getState().setStatus("error");
    }
  };

  const flush = () => {
    if (!pending) return;
    if (timer) clearTimeout(timer);
    timer = null;
    write();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flush();
    });
  }

  return {
    getItem: (name) => {
      if (typeof window === "undefined") return null;
      const raw = window.localStorage.getItem(name);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as { state: T; version?: number };
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      if (typeof window === "undefined") return;
      statusStore.getState().setStatus("saving");
      pending = { name, value };
      if (timer) clearTimeout(timer);
      timer = setTimeout(write, debounceMs);
    },
    removeItem: (name) => {
      if (typeof window === "undefined") return;
      if (timer) clearTimeout(timer);
      pending = null;
      window.localStorage.removeItem(name);
    },
    flush,
  };
}
