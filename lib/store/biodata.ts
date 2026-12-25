"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  createDebouncedStorage,
  createSaveStatusStore,
} from "@/lib/store/save-status";
import {
  BIODATA_SCHEMA_VERSION,
  emptyBiodata,
  newSibling,
  normalizeBiodata,
  type BiodataData,
  type Sibling,
} from "@/lib/biodata/types";
import { BIODATA_EXAMPLE_TITLE, exampleBiodata } from "@/lib/biodata/example";

/* Autosave indicator store: outside the persisted store (no write loops). */
export const useBiodataSaveStatus = createSaveStatusStore();

type Persisted = { data: BiodataData; docTitle: string };

interface BiodataStore extends Persisted {
  setDocTitle: (title: string) => void;
  /** Generic patcher for every object section (personal, astro, family…). */
  setSection: <K extends keyof BiodataData>(
    key: K,
    patch: Partial<BiodataData[K]>
  ) => void;
  /** Template, colour, font and spacing. */
  setMeta: (patch: Partial<BiodataData["meta"]>) => void;
  addSibling: () => void;
  updateSibling: (id: string, patch: Partial<Omit<Sibling, "id">>) => void;
  removeSibling: (id: string) => void;
  moveSibling: (id: string, dir: -1 | 1) => void;
  loadExample: () => void;
  reset: () => void;
}

const debouncedStorage = createDebouncedStorage<Persisted>(
  useBiodataSaveStatus
);

/** Commit any pending debounced save right now (used before printing). */
export const flushBiodataSave = debouncedStorage.flush;

function withSiblings(
  data: BiodataData,
  fn: (siblings: Sibling[]) => Sibling[]
): BiodataData {
  return {
    ...data,
    family: { ...data.family, siblings: fn(data.family.siblings) },
  };
}

export const useBiodataStore = create<BiodataStore>()(
  persist(
    (set) => ({
      data: emptyBiodata(),
      docTitle: "Untitled biodata",

      setDocTitle: (docTitle) => set({ docTitle }),

      setSection: (key, patch) =>
        set((s) => {
          const copy = { ...s.data };
          copy[key] = { ...s.data[key], ...patch } as BiodataData[typeof key];
          return { data: copy };
        }),

      setMeta: (patch) =>
        set((s) => ({
          data: { ...s.data, meta: { ...s.data.meta, ...patch } },
        })),

      addSibling: () =>
        set((s) => ({
          data: withSiblings(s.data, (list) => [...list, newSibling()]),
        })),

      updateSibling: (id, patch) =>
        set((s) => ({
          data: withSiblings(s.data, (list) =>
            list.map((sibling) =>
              sibling.id === id ? { ...sibling, ...patch } : sibling
            )
          ),
        })),

      removeSibling: (id) =>
        set((s) => ({
          data: withSiblings(s.data, (list) =>
            list.filter((sibling) => sibling.id !== id)
          ),
        })),

      moveSibling: (id, dir) =>
        set((s) => ({
          data: withSiblings(s.data, (list) => {
            const from = list.findIndex((sibling) => sibling.id === id);
            const to = from + dir;
            if (from < 0 || to < 0 || to >= list.length) return list;
            const next = [...list];
            const [item] = next.splice(from, 1);
            next.splice(to, 0, item);
            return next;
          }),
        })),

      // Both keep the user's chosen template: only content changes
      loadExample: () =>
        set((s) => ({
          data: { ...exampleBiodata(), meta: { ...s.data.meta } },
          docTitle: BIODATA_EXAMPLE_TITLE,
        })),

      reset: () =>
        set((s) => ({
          data: { ...emptyBiodata(), meta: { ...s.data.meta } },
          docTitle: "Untitled biodata",
        })),
    }),
    {
      name: "marque:biodata:v1",
      version: BIODATA_SCHEMA_VERSION,
      storage: debouncedStorage,
      partialize: (s) => ({ data: s.data, docTitle: s.docTitle }),
      // Hydrate manually after mount (shell) to avoid SSR mismatch
      skipHydration: true,
      migrate: (persisted) => persisted as Persisted,
      merge: (persisted, current) => {
        const saved = persisted as Partial<Persisted> | undefined;
        return {
          ...current,
          ...saved,
          data: normalizeBiodata(saved?.data ?? {}),
        };
      },
    }
  )
);
