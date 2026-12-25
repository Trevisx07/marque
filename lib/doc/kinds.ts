/** The two things Marque makes. */
export type DocKind = "resume" | "biodata";

export const DOC_KINDS: DocKind[] = ["resume", "biodata"];

export const DOC_LABEL: Record<DocKind, string> = {
  resume: "resume",
  biodata: "biodata",
};
