"use client";

import { DOC_KINDS, type DocKind } from "@/lib/doc/kinds";
import {
  clearDraft,
  draftHasContent,
  getDraft,
  loadDraft,
  setDraft,
  type Draft,
} from "@/lib/doc/drafts";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import {
  clearCloudLink,
  fetchCloudDoc,
  getCloudLink,
  hasUnsavedChanges,
  linkDraft,
  saveDraftToCloud,
  setCloudLink,
  trackEvent,
  type CloudLink,
} from "./docs";

/*
 * What happens to the local draft when the person signs in, signs out,
 * starts a new document or opens a saved one. Two rules: work is never
 * thrown away without asking, and one person's draft never ends up in
 * another person's account.
 */

const parkedKey = (kind: DocKind, userId: string) =>
  `marque:${kind}:parked:${userId}`;

/** Set aside a draft that belongs to a different account on this browser. */
function parkDraft(kind: DocKind, link: CloudLink): void {
  window.localStorage.setItem(
    parkedKey(kind, link.userId),
    JSON.stringify({ link, draft: getDraft(kind) })
  );
  clearDraft(kind);
  clearCloudLink(kind);
}

function unparkDraft(kind: DocKind, userId: string): void {
  const raw = window.localStorage.getItem(parkedKey(kind, userId));
  if (!raw) return;
  const parked = JSON.parse(raw) as { link: CloudLink; draft: Draft };
  setDraft(kind, parked.draft);
  setCloudLink(kind, parked.link);
  window.localStorage.removeItem(parkedKey(kind, userId));
}

/** After sign-in: keep this person's draft, or put someone else's aside. */
export async function adoptDrafts(userId: string): Promise<void> {
  for (const kind of DOC_KINDS) {
    try {
      await loadDraft(kind);
      const link = getCloudLink(kind);
      if (link?.userId === userId) continue;
      if (link) parkDraft(kind, link);
      if (!draftHasContent(kind)) {
        unparkDraft(kind, userId);
        continue;
      }
      await saveDraftToCloud(kind, userId, getDraft(kind));
      trackEvent(userId, "draft_migrated", { kind });
    } catch {
      // Offline or at the document cap. The draft stays local, and the
      // save button reports the problem when it is used.
    }
  }
}

/**
 * Make it safe to replace the current draft: save it to the account when
 * signed in, otherwise ask. Returns false if the person wants to keep it.
 */
async function releaseDraft(
  kind: DocKind,
  userId: string | null
): Promise<boolean> {
  await loadDraft(kind);
  if (!draftHasContent(kind)) return true;
  if (userId) {
    // Nothing new here. Saving anyway could undo edits from another device
    const linked = getCloudLink(kind)?.userId === userId;
    if (linked && !hasUnsavedChanges(kind, getDraft(kind))) return true;
    try {
      await saveDraftToCloud(kind, userId, getDraft(kind));
      return true;
    } catch {
      // Fall through and ask
    }
  }
  const { title } = getDraft(kind);
  return window.confirm(
    `"${title}" is only saved in this browser. Replace it? You can't undo this.`
  );
}

export async function startNewDocument(
  kind: DocKind,
  userId: string | null
): Promise<boolean> {
  if (!(await releaseDraft(kind, userId))) return false;
  clearDraft(kind);
  clearCloudLink(kind);
  return true;
}

export async function openSavedDocument(
  kind: DocKind,
  userId: string,
  id: string
): Promise<boolean> {
  await loadDraft(kind);
  // Already open with newer edits: carry on with those
  if (
    getCloudLink(kind)?.id === id &&
    hasUnsavedChanges(kind, getDraft(kind))
  ) {
    return true;
  }
  // Fetch first: if it fails, the current draft is untouched
  const doc = await fetchCloudDoc(kind, id);
  if (!(await releaseDraft(kind, userId))) return false;
  setDraft(kind, doc);
  linkDraft(kind, id, userId, getDraft(kind));
  return true;
}

/** Save everything, sign out, and leave nothing behind on this browser. */
export async function signOut(userId: string): Promise<void> {
  for (const kind of DOC_KINDS) {
    if (!(await releaseDraft(kind, userId))) return;
  }
  // "local" works even when the server can't be reached
  await getSupabaseBrowser().auth.signOut({ scope: "local" });
  for (const kind of DOC_KINDS) {
    clearDraft(kind);
    clearCloudLink(kind);
  }
}
