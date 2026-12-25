"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { saveDraftToCloud } from "@/lib/cloud/docs";
import { getDraft, loadDraft } from "@/lib/doc/drafts";
import { cloudEnabled } from "@/lib/supabase/client";
import { useUser } from "@/lib/auth/use-user";
import { AuthButton } from "@/components/auth/auth-button";
import { AuthDialog, type AuthIntent } from "@/components/auth/auth-dialog";
import { cn } from "@/lib/utils";
import { ACCENT_VARS } from "./accent";
import { ContentPanel } from "./content-panel";
import { DesignPanel } from "./design-panel";
import { PagedPreview } from "./paged-preview";
import { TopBar } from "./top-bar";
import type { BuilderConfig, DocumentShape } from "./types";

type View = "content" | "design" | "preview";

const VIEWS: { id: View; label: string }[] = [
  { id: "content", label: "Content" },
  { id: "design", label: "Design" },
  { id: "preview", label: "Preview" },
];

function Preview<TData extends DocumentShape>({
  config,
}: {
  config: BuilderConfig<TData>;
}) {
  const { useStore, getTemplate, hasContent, example } = config;
  const data = useStore((s) => s.data);
  const filled = hasContent(data);
  const { component: Template } = getTemplate(data.meta.templateId);
  const page = useMemo(
    () => (
      <Template data={filled ? data : { ...example, meta: data.meta }} />
    ),
    [Template, data, example, filled]
  );
  return (
    <PagedPreview
      notice={
        !filled && (
          <p className="shrink-0 border-b border-border-subtle bg-[var(--accent-soft)] px-4 py-2.5 text-[13px] text-[color:var(--accent-strong)]">
            This is sample content. It disappears as soon as you start typing.
          </p>
        )
      }
    >
      {page}
    </PagedPreview>
  );
}

/** Editor for one document: content or design on the left, live A4 pages
 * on the right. Phones show one at a time. */
export function DocumentBuilder<TData extends DocumentShape>({
  config,
}: {
  config: BuilderConfig<TData>;
}) {
  const { kind, useStore, useStatus, flush, templates, setName, hasContent } =
    config;
  const title = useStore((s) => s.docTitle);
  const setTitle = useStore((s) => s.setDocTitle);
  const status = useStatus((s) => s.status);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>("content");
  const [auth, setAuth] = useState<AuthIntent | null>(null);
  const skippedAuth = useRef(false);
  const { user } = useUser();

  // Load the draft, then apply ?template= and ?name= from the site
  useEffect(() => {
    void loadDraft(kind).then(() => {
      const params = new URLSearchParams(window.location.search);
      const template = params.get("template");
      const name = params.get("name")?.trim();
      const state = useStore.getState();
      if (template && templates.some((t) => t.id === template && !t.isPremium)) {
        state.setMeta({
          templateId: template,
          accent: undefined,
          font: undefined,
        });
      }
      if (name && !hasContent(state.data)) setName(name.slice(0, 80));
      if (template || name) {
        window.history.replaceState(null, "", window.location.pathname);
      }
      setReady(true);
    });
  }, [kind, templates, useStore, hasContent, setName]);

  const print = useCallback(() => {
    // The print tab reads the draft from storage
    flush();
    window.open(`/build/${kind}/print`, "_blank");
  }, [flush, kind]);

  // Signed-out people get one offer to create an account, never a wall
  const download = useCallback(() => {
    if (cloudEnabled && !user && !skippedAuth.current) setAuth("download");
    else print();
  }, [user, print]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        download();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [download]);

  if (!ready) {
    return (
      <div className="flex h-dvh items-center justify-center text-sm text-muted">
        Opening your {kind}…
      </div>
    );
  }

  const panel = view === "design" ? "design" : "content";

  return (
    <div style={ACCENT_VARS[kind]} className="flex h-dvh flex-col">
      <h1 className="sr-only">
        {kind === "resume" ? "Resume builder" : "Biodata builder"}
      </h1>
      <TopBar
        title={title}
        placeholder={`Untitled ${kind}`}
        status={status}
        onTitleChange={setTitle}
        onDownload={download}
        account={
          cloudEnabled && (
            <AuthButton
              onRequestAuth={() => setAuth("save")}
              onSave={(u) => saveDraftToCloud(kind, u.id, getDraft(kind))}
            />
          )
        }
      />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div
          className={cn(
            "flex min-h-0 flex-col border-border-subtle lg:w-[46%] lg:min-w-[420px] lg:max-w-[720px] lg:border-r",
            view === "preview" ? "shrink-0" : "flex-1 lg:flex-none"
          )}
        >
          <div
            role="tablist"
            aria-label="Editor"
            className="flex h-11 shrink-0 gap-6 border-b border-border-subtle px-5 sm:px-6"
          >
            {VIEWS.map(({ id, label }) => {
              const selected = view === id;
              // Desktop always shows the preview, so its tab is phone only
              const shown = selected || (id === panel && view === "preview");
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setView(id)}
                  className={cn(
                    "-mb-px cursor-pointer border-b-2 text-sm font-medium",
                    id === "preview" && "lg:hidden",
                    selected
                      ? "border-[color:var(--accent)] text-foreground"
                      : "border-transparent text-muted hover:text-foreground",
                    shown && "lg:border-[color:var(--accent)] lg:text-foreground"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div
            className={cn(
              "min-h-0 flex-1",
              view === "preview" && "hidden lg:block"
            )}
          >
            {panel === "design" ? (
              <DesignPanel config={config} />
            ) : (
              <ContentPanel config={config} />
            )}
          </div>
        </div>
        <div
          className={cn(
            "min-h-0 min-w-0 flex-1",
            view !== "preview" && "hidden lg:block"
          )}
        >
          <Preview config={config} />
        </div>
      </div>

      <AuthDialog
        intent={auth}
        kind={kind}
        onClose={() => setAuth(null)}
        onAuthed={() => {
          setAuth(null);
          if (auth === "download") print();
        }}
        onSkip={() => {
          skippedAuth.current = true;
          setAuth(null);
          print();
        }}
      />
    </div>
  );
}
