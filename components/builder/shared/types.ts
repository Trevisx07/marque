import type { ComponentType } from "react";
import type { DesignOptions } from "@/lib/doc/design";
import type { DocKind } from "@/lib/doc/kinds";
import type { SaveStatusStore } from "@/lib/store/save-status";

export interface DocumentShape {
  meta: DesignOptions & { templateId: string };
}

export interface TemplateItem<TData> {
  id: string;
  name: string;
  tag: string;
  category: string;
  accent: string;
  isPremium?: boolean;
  component: ComponentType<{ data: TData }>;
}

/** The part of each document store the shared builder needs. */
export interface BuilderState<TData> {
  data: TData;
  docTitle: string;
  setDocTitle: (title: string) => void;
  setMeta: (patch: DesignOptions & { templateId?: string }) => void;
  loadExample: () => void;
}

export interface BuilderStore<TData> {
  <T>(selector: (state: BuilderState<TData>) => T): T;
  getState: () => BuilderState<TData>;
}

/**
 * Everything that differs between the resume and biodata builders. A new
 * document type needs a model, templates, form sections and one of these.
 */
export interface BuilderConfig<TData extends DocumentShape> {
  kind: DocKind;
  useStore: BuilderStore<TData>;
  useStatus: SaveStatusStore;
  flush: () => void;
  templates: TemplateItem<TData>[];
  getTemplate: (id: string) => TemplateItem<TData>;
  example: TData;
  hasContent: (data: TData) => boolean;
  /** Prefills the name typed on the landing page. */
  setName: (name: string) => void;
  colors: string[];
  sections: { id: string; label: string; component: ComponentType }[];
  /** Extra controls at the top of the Design tab. */
  designExtras?: ComponentType;
}
