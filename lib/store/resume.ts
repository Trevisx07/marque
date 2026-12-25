"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  createDebouncedStorage,
  createSaveStatusStore,
} from "@/lib/store/save-status";
import {
  RESUME_SCHEMA_VERSION,
  emptyResume,
  newItem,
  normalizeResume,
  uid,
  type Contact,
  type CustomSection,
  type RepeatableItem,
  type RepeatableKey,
  type ResumeData,
  type ResumeLink,
  type ResumeMeta,
} from "@/lib/resume/types";
import { EXAMPLE_TITLE, exampleResume } from "@/lib/resume/example";

/* Autosave indicator store: outside the persisted store (no write loops). */
export const useSaveStatus = createSaveStatusStore();

/* ------------------------------------------------------------------ */
/* Persisted store                                                     */
/* ------------------------------------------------------------------ */

type Persisted = { data: ResumeData; docTitle: string };

interface ResumeStore extends Persisted {
  setDocTitle: (title: string) => void;
  setContact: (patch: Partial<Omit<Contact, "links">>) => void;
  addLink: () => void;
  updateLink: (id: string, patch: Partial<Omit<ResumeLink, "id">>) => void;
  removeLink: (id: string) => void;
  setSummary: (summary: string) => void;
  setSkills: (skills: string[]) => void;
  addItem: (key: RepeatableKey) => void;
  updateItem: <K extends RepeatableKey>(
    key: K,
    id: string,
    patch: Partial<RepeatableItem<K>>
  ) => void;
  removeItem: (key: RepeatableKey, id: string) => void;
  duplicateItem: (key: RepeatableKey, id: string) => void;
  moveItem: (key: RepeatableKey, id: string, dir: -1 | 1) => void;
  addSection: (title: string) => void;
  updateSection: (id: string, patch: Partial<Omit<CustomSection, "id">>) => void;
  removeSection: (id: string) => void;
  /** Template, colour, font and spacing. */
  setMeta: (patch: Partial<ResumeMeta>) => void;
  loadExample: () => void;
  reset: () => void;
}

/** Immutable list update helper for the three repeatable sections. */
function mapList<K extends RepeatableKey>(
  data: ResumeData,
  key: K,
  fn: (list: RepeatableItem<K>[]) => RepeatableItem<K>[]
): ResumeData {
  const copy = { ...data };
  copy[key] = fn(data[key] as RepeatableItem<K>[]) as ResumeData[K];
  return copy;
}

/* Debounced localStorage writes (800ms) driving the SAVING… → SAVED cycle. */
const debouncedStorage = createDebouncedStorage<Persisted>(useSaveStatus);

/** Commit any pending debounced save right now (used before printing). */
export const flushResumeSave = debouncedStorage.flush;

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set) => ({
      data: emptyResume(),
      docTitle: "Untitled resume",

      setDocTitle: (docTitle) => set({ docTitle }),

      setContact: (patch) =>
        set((s) => ({
          data: { ...s.data, contact: { ...s.data.contact, ...patch } },
        })),

      addLink: () =>
        set((s) => ({
          data: {
            ...s.data,
            contact: {
              ...s.data.contact,
              links: [...s.data.contact.links, { id: uid(), label: "", url: "" }],
            },
          },
        })),

      updateLink: (id, patch) =>
        set((s) => ({
          data: {
            ...s.data,
            contact: {
              ...s.data.contact,
              links: s.data.contact.links.map((l) =>
                l.id === id ? { ...l, ...patch } : l
              ),
            },
          },
        })),

      removeLink: (id) =>
        set((s) => ({
          data: {
            ...s.data,
            contact: {
              ...s.data.contact,
              links: s.data.contact.links.filter((l) => l.id !== id),
            },
          },
        })),

      setSummary: (summary) => set((s) => ({ data: { ...s.data, summary } })),

      setSkills: (skills) => set((s) => ({ data: { ...s.data, skills } })),

      addItem: (key) =>
        set((s) => ({
          data: mapList(s.data, key, (list) => [...list, newItem(key)]),
        })),

      updateItem: (key, id, patch) =>
        set((s) => ({
          data: mapList(s.data, key, (list) =>
            list.map((item) => (item.id === id ? { ...item, ...patch } : item))
          ),
        })),

      removeItem: (key, id) =>
        set((s) => ({
          data: mapList(s.data, key, (list) =>
            list.filter((item) => item.id !== id)
          ),
        })),

      duplicateItem: (key, id) =>
        set((s) => ({
          data: mapList(s.data, key, (list) => {
            const index = list.findIndex((item) => item.id === id);
            if (index < 0) return list;
            const next = [...list];
            next.splice(index + 1, 0, { ...list[index], id: uid() });
            return next;
          }),
        })),

      moveItem: (key, id, dir) =>
        set((s) => ({
          data: mapList(s.data, key, (list) => {
            const from = list.findIndex((item) => item.id === id);
            const to = from + dir;
            if (from < 0 || to < 0 || to >= list.length) return list;
            const next = [...list];
            const [item] = next.splice(from, 1);
            next.splice(to, 0, item);
            return next;
          }),
        })),

      addSection: (title) =>
        set((s) => ({
          data: {
            ...s.data,
            custom: [...s.data.custom, { id: uid(), title, items: [""] }],
          },
        })),

      updateSection: (id, patch) =>
        set((s) => ({
          data: {
            ...s.data,
            custom: s.data.custom.map((section) =>
              section.id === id ? { ...section, ...patch } : section
            ),
          },
        })),

      removeSection: (id) =>
        set((s) => ({
          data: {
            ...s.data,
            custom: s.data.custom.filter((section) => section.id !== id),
          },
        })),

      setMeta: (patch) =>
        set((s) => ({
          data: { ...s.data, meta: { ...s.data.meta, ...patch } },
        })),

      // Both keep the user's chosen template: only content changes
      loadExample: () =>
        set((s) => ({
          data: { ...exampleResume(), meta: { ...s.data.meta } },
          docTitle: EXAMPLE_TITLE,
        })),

      reset: () =>
        set((s) => ({
          data: { ...emptyResume(), meta: { ...s.data.meta } },
          docTitle: "Untitled resume",
        })),
    }),
    {
      name: "marque:resume:v1",
      version: RESUME_SCHEMA_VERSION,
      storage: debouncedStorage,
      partialize: (s) => ({ data: s.data, docTitle: s.docTitle }),
      // Hydrate manually after mount (BuilderShell) to avoid SSR mismatch
      skipHydration: true,
      migrate: (persisted) => persisted as Persisted,
      merge: (persisted, current) => {
        const saved = persisted as Partial<Persisted> | undefined;
        return {
          ...current,
          ...saved,
          data: normalizeResume(saved?.data ?? {}),
        };
      },
    }
  )
);
