"use client";

import { getSupabaseBrowser } from "@/lib/supabase/client";
import { SCHEMA_VERSION, type DocData, type Draft } from "@/lib/doc/drafts";
import type { DocKind } from "@/lib/doc/kinds";

/**
 * Saved documents. The local draft can be linked to a saved row, which is
 * how a later save updates that row instead of creating a second copy.
 */

const TABLE: Record<DocKind, "resumes" | "biodatas"> = {
  resume: "resumes",
  biodata: "biodatas",
};

const linkKey = (kind: DocKind) => `marque:${kind}:cloud:v1`;

export interface CloudLink {
  /** Saved row the local draft belongs to. */
  id: string;
  userId: string;
  /** Fingerprint of the draft when it was last in step with that row. */
  synced?: string;
}

function fingerprint(draft: Draft): string {
  const text = JSON.stringify([draft.title, draft.data]);
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (Math.imul(hash, 31) + text.charCodeAt(i)) | 0;
  }
  return `${text.length}:${hash}`;
}

/** True when the draft has changes its saved row doesn't have. */
export function hasUnsavedChanges(kind: DocKind, draft: Draft): boolean {
  return getCloudLink(kind)?.synced !== fingerprint(draft);
}

/** The database refused the insert: the account is at its document cap. */
export class DocLimitError extends Error {
  constructor() {
    super("Your account holds 2 documents. Contact us if you need more.");
    this.name = "DocLimitError";
  }
}

export function getCloudLink(kind: DocKind): CloudLink | null {
  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(linkKey(kind)) ?? "null"
    ) as Partial<CloudLink> | null;
    return parsed?.id && parsed.userId
      ? { id: parsed.id, userId: parsed.userId, synced: parsed.synced }
      : null;
  } catch {
    return null;
  }
}

/** Link the draft to a row it now matches. */
export function linkDraft(
  kind: DocKind,
  id: string,
  userId: string,
  draft: Draft
): void {
  setCloudLink(kind, { id, userId, synced: fingerprint(draft) });
}

export function setCloudLink(kind: DocKind, link: CloudLink): void {
  window.localStorage.setItem(linkKey(kind), JSON.stringify(link));
}

export function clearCloudLink(kind: DocKind): void {
  window.localStorage.removeItem(linkKey(kind));
}

/** Returns false when the row no longer exists (or isn't this user's). */
async function updateCloudDoc(
  kind: DocKind,
  id: string,
  draft: Draft
): Promise<boolean> {
  // An update that matches nothing is not an error, so ask for the rows back
  const { data, error } = await getSupabaseBrowser()
    .from(TABLE[kind])
    .update({
      title: draft.title,
      data: draft.data,
      schema_version: SCHEMA_VERSION[kind],
    })
    .eq("id", id)
    .select("id");
  if (error) throw error;
  return (data ?? []).length > 0;
}

/** Update the linked row, or create one and link it. Throws if it can't. */
export async function saveDraftToCloud(
  kind: DocKind,
  userId: string,
  draft: Draft
): Promise<void> {
  const link = getCloudLink(kind);
  if (link?.userId === userId && (await updateCloudDoc(kind, link.id, draft))) {
    linkDraft(kind, link.id, userId, draft);
    return;
  }
  const { data, error } = await getSupabaseBrowser()
    .from(TABLE[kind])
    .insert({
      user_id: userId,
      title: draft.title,
      data: draft.data,
      schema_version: SCHEMA_VERSION[kind],
    })
    .select("id")
    .single();
  // 42501: row level security refused, which here means the document cap
  if (error?.code === "42501") throw new DocLimitError();
  if (error) throw error;
  linkDraft(kind, (data as { id: string }).id, userId, draft);
}

/** The list leaves out the document itself, which can contain a photo. */
export interface CloudDocSummary {
  id: string;
  title: string;
  updated_at: string;
  template_id: string | null;
}

export async function listCloudDocs(kind: DocKind): Promise<CloudDocSummary[]> {
  const { data, error } = await getSupabaseBrowser()
    .from(TABLE[kind])
    .select("id,title,updated_at,template_id:data->meta->>templateId")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as CloudDocSummary[];
}

export async function fetchCloudDoc(kind: DocKind, id: string): Promise<Draft> {
  const { data, error } = await getSupabaseBrowser()
    .from(TABLE[kind])
    .select("title,data")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as unknown as { title: string; data: DocData };
}

export async function deleteCloudDoc(kind: DocKind, id: string): Promise<void> {
  const { error } = await getSupabaseBrowser()
    .from(TABLE[kind])
    .delete()
    .eq("id", id);
  if (error) throw error;
  if (getCloudLink(kind)?.id === id) clearCloudLink(kind);
}

/** Product event. Never blocks or fails the action it describes. */
export function trackEvent(
  userId: string,
  type: string,
  payload: Record<string, unknown> = {}
): void {
  // The query only runs once .then() is called
  void getSupabaseBrowser()
    .from("events")
    .insert({ user_id: userId, type, payload })
    .then(() => undefined);
}
