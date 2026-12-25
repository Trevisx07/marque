"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { Button } from "@/components/ui/button";
import { useUser } from "@/lib/auth/use-user";
import { FREE_DOC_LIMIT } from "@/lib/billing/plans";
import { usePlan } from "@/lib/billing/use-plan";
import {
  deleteCloudDoc,
  listCloudDocs,
  type CloudDocSummary,
} from "@/lib/cloud/docs";
import {
  openSavedDocument,
  signOut,
  startNewDocument,
} from "@/lib/cloud/session";
import { DOC_KINDS, type DocKind } from "@/lib/doc/kinds";
import { getBiodataTemplate } from "@/templates/biodata";
import { getTemplate } from "@/templates/resume";

const HEADING: Record<DocKind, string> = {
  resume: "Resumes",
  biodata: "Biodata",
};

const templateName = (kind: DocKind, id: string | null) =>
  (kind === "resume" ? getTemplate : getBiodataTemplate)(id ?? "").name;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" });

function DocRow({
  kind,
  doc,
  userId,
  onDeleted,
}: {
  kind: DocKind;
  doc: CloudDocSummary;
  userId: string;
  onDeleted: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (failed: string, action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch {
      setError(failed);
    }
    setBusy(false);
  };

  const open = () =>
    run("This document couldn't be opened. Try again.", async () => {
      if (await openSavedDocument(kind, userId, doc.id)) {
        router.push(`/build/${kind}`);
      }
    });

  const remove = () => {
    if (!window.confirm(`Delete "${doc.title}"? You can't undo this.`)) return;
    void run("This document couldn't be deleted. Try again.", async () => {
      await deleteCloudDoc(kind, doc.id);
      onDeleted();
    });
  };

  return (
    <li className="flex items-center gap-3 border-b border-border-subtle py-4">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{doc.title}</p>
        <p className="text-[15px] text-muted">
          {templateName(kind, doc.template_id)}, edited{" "}
          {formatDate(doc.updated_at)}
        </p>
        {error && (
          <p role="alert" className="text-[15px] text-danger">
            {error}
          </p>
        )}
      </div>
      <Button
        size="sm"
        variant="secondary"
        disabled={busy}
        aria-label={`Open ${doc.title}`}
        onClick={() => void open()}
      >
        Open
      </Button>
      <button
        type="button"
        onClick={remove}
        disabled={busy}
        aria-label={`Delete ${doc.title}`}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded text-muted hover:bg-surface hover:text-danger"
      >
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    </li>
  );
}

type Lists = Record<DocKind, CloudDocSummary[]>;

export function DocumentsClient() {
  const router = useRouter();
  const { user, loading } = useUser();
  const { plan } = usePlan();
  const [lists, setLists] = useState<Lists | null>(null);
  const [failed, setFailed] = useState(false);
  const userId = user?.id;

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [resume, biodata] = await Promise.all(DOC_KINDS.map(listCloudDocs));
      setLists({ resume, biodata });
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (userId) void load();
    else router.replace("/login?next=/documents");
  }, [userId, loading, load, router]);

  if (!user) {
    return (
      <div className="flex h-dvh items-center justify-center text-muted">
        Opening your documents…
      </div>
    );
  }

  const total = lists ? lists.resume.length + lists.biodata.length : 0;

  return (
    <>
      <Nav />
      <main
        id="main"
        className="mx-auto min-h-[70dvh] max-w-3xl px-5 py-14 sm:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="type-title">My documents</h1>
            <p className="mt-2 break-all text-muted">{user.email}</p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void signOut(user.id)}
          >
            Sign out
          </Button>
        </div>
        {plan === "free" && lists && (
          <p className="mt-6 bg-accent-soft px-4 py-3 text-[15px]">
            {total} of {FREE_DOC_LIMIT} free documents used. Need more?{" "}
            <a href="/contact" className="text-accent underline">
              Contact me
            </a>
            .
          </p>
        )}
        {failed && (
          <div role="alert" className="mt-8">
            <p>
              Your saved documents couldn&apos;t be loaded. They are not lost.
              Check your connection and try again.
            </p>
            <Button size="sm" className="mt-3" onClick={() => void load()}>
              Try again
            </Button>
          </div>
        )}
        {!failed &&
          DOC_KINDS.map((kind) => (
            <section key={kind} aria-label={HEADING[kind]} className="mt-12">
              <div className="flex items-center justify-between border-b-2 border-foreground pb-3">
                <h2 className="font-display text-2xl font-semibold">
                  {HEADING[kind]}
                </h2>
                <Button
                  size="sm"
                  variant={kind}
                  onClick={async () => {
                    if (await startNewDocument(kind, user.id)) {
                      router.push(`/build/${kind}`);
                    }
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  New {kind}
                </Button>
              </div>
              {!lists ? (
                <p className="py-5 text-muted">Loading…</p>
              ) : lists[kind].length ? (
                <ul>
                  {lists[kind].map((doc) => (
                    <DocRow
                      key={doc.id}
                      kind={kind}
                      doc={doc}
                      userId={user.id}
                      onDeleted={() =>
                        setLists({
                          ...lists,
                          [kind]: lists[kind].filter((d) => d.id !== doc.id),
                        })
                      }
                    />
                  ))}
                </ul>
              ) : (
                <p className="py-5 text-muted">
                  No saved {kind} yet. Start one, then press Save to account.
                </p>
              )}
            </section>
          ))}
      </main>
      <Footer />
    </>
  );
}
