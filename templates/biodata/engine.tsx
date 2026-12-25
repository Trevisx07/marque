"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { BiodataData } from "@/lib/biodata/types";
import {
  biodataGroups,
  type Row as RowItem,
  type RowGroup,
} from "@/lib/biodata/rows";
import { translate } from "@/lib/biodata/labels";
import {
  DENSITY,
  FONT_SCALE,
  FONT_STACK,
  shade,
  tint,
} from "@/lib/doc/design";
import {
  Block,
  PerPage,
  documentHeight,
  useDocument,
} from "@/templates/shared/document";
import { FRAME_MARGIN, Frame } from "./frames";
import type { BiodataSpec } from "./types";

interface Theme {
  spec: BiodataSpec;
  accent: string;
  /** Accent as text: lightened on dark pages. */
  title: string;
  metal: string;
  paper: string;
  ink: string;
  label: string;
  rule: string;
  head: string;
  f: (px: number) => number;
  g: (px: number) => number;
}

function createTheme(spec: BiodataSpec, data: BiodataData): Theme {
  const { font, density } = data.meta;
  const accent = data.meta.accent ?? spec.accent;
  const step = DENSITY[density ?? "normal"];
  const type = (spec.size ?? 1) * step.type * (FONT_SCALE[font ?? spec.font] ?? 1);
  return {
    spec,
    accent,
    title: spec.dark ? spec.metal : accent,
    metal: spec.metal,
    paper: spec.dark
      ? `color-mix(in srgb, ${accent} 72%, #06070d)`
      : spec.paper,
    ink: spec.dark ? "#f7f2e4" : "#241f1f",
    label: spec.dark ? "#d9cda9" : "#5f5757",
    rule: `color-mix(in srgb, ${spec.metal} 45%, transparent)`,
    head: FONT_STACK[font ?? spec.headFont],
    f: (px) => Math.round(px * type * 100) / 100,
    g: (px) => Math.round(px * step.space * 10) / 10,
  };
}

/* ------------------------------------------------------------------ */
/* Groups                                                              */
/* ------------------------------------------------------------------ */

function Heading({
  t,
  children,
  side = false,
}: {
  t: Theme;
  children: string;
  side?: boolean;
}) {
  const kind = side ? "rule" : t.spec.heading;
  const serif = t.spec.headFont === "instrument";
  const base: CSSProperties = {
    fontFamily: t.head,
    fontSize: t.f(serif ? 18 : 14),
    fontWeight: serif ? 400 : 650,
    lineHeight: 1.25,
    color: side ? "#ffffff" : t.title,
  };
  if (kind === "ornament") {
    const line = <span style={{ flex: 1, height: 1, background: t.rule }} />;
    return (
      <h2
        style={{
          ...base,
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: t.g(7),
        }}
      >
        {line}
        {children}
        {line}
      </h2>
    );
  }
  if (kind === "filled") {
    return (
      <h2
        style={{
          ...base,
          fontSize: t.f(serif ? 16 : 12.5),
          color: "#ffffff",
          background: t.accent,
          padding: "3px 12px",
        }}
      >
        {children}
      </h2>
    );
  }
  if (kind === "rule") {
    return (
      <h2
        style={{
          ...base,
          paddingBottom: t.g(4),
          marginBottom: t.g(6),
          borderBottom: `1px solid ${side ? "rgba(255,255,255,0.35)" : t.rule}`,
        }}
      >
        {children}
      </h2>
    );
  }
  return <h2 style={{ ...base, marginBottom: t.g(5) }}>{children}</h2>;
}

function Row({
  t,
  label,
  value,
  labelWidth,
  side,
}: {
  t: Theme;
  label: string;
  value: string;
  labelWidth: number;
  side: boolean;
}) {
  const table = t.spec.layout === "table";
  const text: CSSProperties = {
    fontSize: t.f(11.6),
    lineHeight: 1.4,
    overflowWrap: "anywhere",
  };
  if (side) {
    return (
      <div style={{ padding: `${t.g(3)}px 0` }}>
        <p style={{ ...text, fontSize: t.f(10), color: "rgba(255,255,255,0.75)" }}>
          {label}
        </p>
        <p style={{ ...text, color: "#fff" }}>{value}</p>
      </div>
    );
  }
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `${labelWidth}px 1fr`,
        columnGap: 12,
        padding: table ? `${t.g(2.8)}px 12px` : `${t.g(2.3)}px 0`,
      }}
    >
      <span style={{ ...text, color: t.label }}>{label}</span>
      <span style={{ ...text, fontWeight: 500, color: t.ink }}>{value}</span>
    </div>
  );
}

/** With the full width free, two short rows share a line. */
function pairShortRows(rows: RowItem[]): RowItem[][] {
  const isShort = (row: RowItem) => row.value.length <= 34;
  const lines: RowItem[][] = [];
  for (const row of rows) {
    const last = lines.at(-1);
    if (last?.length === 1 && isShort(last[0]) && isShort(row)) last.push(row);
    else lines.push([row]);
  }
  return lines;
}

function Group({
  t,
  group,
  labelWidth = 128,
  side = false,
  wide = false,
}: {
  t: Theme;
  group: RowGroup;
  labelWidth?: number;
  side?: boolean;
  /** The group has the full page width to itself. */
  wide?: boolean;
}) {
  const lines = wide ? pairShortRows(group.rows) : group.rows.map((r) => [r]);
  const items: ReactNode[] = lines.map((line, i) => (
    <div
      key={i}
      style={{
        display: "grid",
        gridTemplateColumns: line.length > 1 ? "1fr 1fr" : "1fr",
        columnGap: 24,
        background:
          t.spec.layout === "table" && i % 2
            ? tint(t.accent, 0.95)
            : undefined,
      }}
    >
      {line.map((row) => (
        <Row
          key={row.label}
          t={t}
          label={row.label}
          value={row.value}
          labelWidth={labelWidth}
          side={side}
        />
      ))}
    </div>
  ));
  if (group.paragraph) {
    items.push(
      <p
        key="paragraph"
        style={{
          padding: t.spec.layout === "table" ? "6px 12px" : `${t.g(4)}px 0 0`,
          fontSize: t.f(11.6),
          lineHeight: 1.55,
          color: t.ink,
        }}
      >
        {group.paragraph}
      </p>
    );
  }
  return (
    <section
      style={{
        minWidth: 0,
        border:
          t.spec.layout === "table"
            ? `1px solid ${tint(t.accent, 0.72)}`
            : undefined,
      }}
    >
      {items.map((item, i) => (
        <Block key={i}>
          {i === 0 && (
            <Heading t={t} side={side}>
              {group.title}
            </Heading>
          )}
          {item}
        </Block>
      ))}
    </section>
  );
}

function Stack({ gap, children }: { gap: number; children: ReactNode[] }) {
  return children.filter(Boolean).map((child, i) => (
    <Fragment key={i}>
      {i > 0 && <div style={{ height: gap }} />}
      {child}
    </Fragment>
  ));
}

/** Short groups share a line, long ones get the full width. */
function Paired({ t, groups }: { t: Theme; groups: RowGroup[] }) {
  const find = (id: string) => groups.find((group) => group.id === id);
  const lines = [
    ["personal"],
    ["astro", "religion"],
    ["education"],
    ["family"],
    ["lifestyle", "partner"],
    ["contact"],
  ]
    .map((ids) => ids.map(find).filter((g): g is RowGroup => Boolean(g)))
    .filter((line) => line.length);

  return (
    <Stack gap={t.g(15)}>
      {lines.map((line) =>
        line.length === 1 ? (
          <Group key={line[0].id} t={t} group={line[0]} labelWidth={104} wide />
        ) : (
          <div
            key={line[0].id}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              columnGap: 30,
            }}
          >
            {line.map((group) => (
              <Group key={group.id} t={t} group={group} labelWidth={92} />
            ))}
          </div>
        )
      )}
    </Stack>
  );
}

function Columns({ t, groups }: { t: Theme; groups: RowGroup[] }) {
  const pick = (ids: string[]) => groups.filter((g) => ids.includes(g.id));
  const columns = [
    pick(["personal", "astro", "religion"]),
    pick(["education", "family"]),
  ].filter((column) => column.length);
  const rest = [pick(["lifestyle", "partner"]), pick(["contact"])];
  const row = (parts: RowGroup[][]) =>
    parts.length > 0 && (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: parts.map(() => "minmax(0,1fr)").join(" "),
          columnGap: 36,
        }}
      >
        {parts.map((part, i) => (
          <div key={i} style={{ minWidth: 0 }}>
            <Stack gap={t.g(18)}>
              {part.map((group) => (
                <Group key={group.id} t={t} group={group} labelWidth={104} />
              ))}
            </Stack>
          </div>
        ))}
      </div>
    );
  return (
    <Stack gap={t.g(18)}>
      {[row(columns), row(rest[0].map((group) => [group])), row(rest[1].length ? [rest[1]] : [])]}
    </Stack>
  );
}

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

function Invocation({ t, data }: { t: Theme; data: BiodataData }) {
  const { omStyle, invocation } = data.meta;
  if (omStyle === "none") return null;
  if (omStyle === "om") {
    return (
      <p
        style={{
          fontFamily: "var(--f-devanagari), serif",
          fontSize: 27,
          lineHeight: 1.1,
          color: t.title,
        }}
      >
        ॐ
      </p>
    );
  }
  const text = omStyle === "text" ? "॥ श्री गणेशाय नमः ॥" : invocation?.trim();
  if (!text) return null;
  return (
    <p style={{ fontSize: t.f(14), lineHeight: 1.4, color: t.title }}>{text}</p>
  );
}

function Photo({
  t,
  data,
  width,
  height,
  radius = 4,
}: {
  t: Theme;
  data: BiodataData;
  width: number;
  height: number;
  radius?: number | string;
}) {
  if (!data.photo.dataUrl) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={data.photo.dataUrl}
      alt=""
      style={{
        width,
        height,
        flexShrink: 0,
        objectFit: "cover",
        objectPosition: data.photo.position,
        borderRadius: radius,
        border: `2px solid ${t.metal}`,
        outline: `1px solid ${t.rule}`,
        outlineOffset: 3,
      }}
    />
  );
}

function Name({ t, data, size }: { t: Theme; data: BiodataData; size: number }) {
  const name = data.personal.fullName.trim();
  const serif = t.spec.headFont === "instrument";
  return (
    <h1
      style={{
        fontFamily: t.head,
        fontSize: t.f(size),
        fontWeight: serif ? 400 : 700,
        lineHeight: 1.08,
        letterSpacing: "-0.012em",
        color: t.title,
        opacity: name ? 1 : 0.45,
        overflowWrap: "anywhere",
      }}
    >
      {name || "Your Name"}
    </h1>
  );
}

function Header({ t, data }: { t: Theme; data: BiodataData }) {
  const label = (
    <p style={{ fontSize: t.f(13), lineHeight: 1.5, color: t.label }}>
      {translate("Biodata", data.meta.language)}
    </p>
  );
  const hasPhoto = Boolean(data.photo.dataUrl);
  const kind = t.spec.header;

  if (kind === "portrait") {
    return (
      <header
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 5,
          paddingTop: t.spec.frame === "arch" ? 34 : 0,
          marginBottom: t.g(20),
        }}
      >
        <Invocation t={t} data={data} />
        {hasPhoto && (
          <div style={{ margin: "8px 0 10px" }}>
            <Photo t={t} data={data} width={132} height={160} radius="66px 66px 6px 6px" />
          </div>
        )}
        <Name t={t} data={data} size={34} />
        {label}
      </header>
    );
  }
  if (kind === "split") {
    return (
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 28,
          paddingBottom: t.g(16),
          marginBottom: t.g(18),
          borderBottom: `2px solid ${t.accent}`,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <Invocation t={t} data={data} />
          <Name t={t} data={data} size={36} />
          {label}
        </div>
        <Photo t={t} data={data} width={118} height={146} />
      </header>
    );
  }
  if (kind === "poster") {
    return (
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 30,
          marginBottom: t.g(26),
        }}
      >
        <Photo t={t} data={data} width={150} height={190} radius={0} />
        <div style={{ minWidth: 0 }}>
          <Invocation t={t} data={data} />
          <Name t={t} data={data} size={54} />
          {label}
        </div>
      </header>
    );
  }
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 26,
        marginBottom: t.g(16),
      }}
    >
      {hasPhoto && <div style={{ width: 112, flexShrink: 0 }} />}
      <div style={{ flex: 1, textAlign: "center", minWidth: 0 }}>
        <Invocation t={t} data={data} />
        <Name t={t} data={data} size={34} />
        {label}
      </div>
      <Photo t={t} data={data} width={112} height={138} />
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* The document                                                        */
/* ------------------------------------------------------------------ */

const PANEL = 252;

export function BiodataDocument({
  spec,
  data,
}: {
  spec: BiodataSpec;
  data: BiodataData;
}) {
  const { pages } = useDocument();
  const t = createTheme(spec, data);
  const margin = FRAME_MARGIN[spec.frame];
  const groups = biodataGroups(data);
  const sheet: CSSProperties = {
    position: "relative",
    minHeight: documentHeight(pages),
    background: t.paper,
    color: t.ink,
    fontFamily: FONT_STACK[data.meta.font ?? spec.font],
  };

  if (spec.layout === "sidebar") {
    const inPanel = ["contact", "astro", "religion"];
    const panel = inPanel
      .map((id) => groups.find((group) => group.id === id))
      .filter((group): group is RowGroup => Boolean(group));
    return (
      <div data-page-margin={48} style={sheet}>
        <PerPage>
          {() => (
            <div
              style={{
                width: PANEL,
                height: "100%",
                background: shade(t.accent, 0.1),
                borderRight: `4px solid ${t.metal}`,
              }}
            />
          )}
        </PerPage>
        <div style={{ position: "relative", display: "flex" }}>
          <aside style={{ width: PANEL, flexShrink: 0, padding: "48px 28px" }}>
            {data.photo.dataUrl && (
              <Block>
                <div style={{ marginBottom: 26 }}>
                  <Photo t={t} data={data} width={192} height={236} />
                </div>
              </Block>
            )}
            <Stack gap={t.g(20)}>
              {panel.map((group) => (
                <Group key={group.id} t={t} group={group} side />
              ))}
            </Stack>
          </aside>
          <main style={{ flex: 1, minWidth: 0, padding: "48px 42px 48px 36px" }}>
            <Block>
              <div style={{ marginBottom: t.g(22) }}>
                <Invocation t={t} data={data} />
                <Name t={t} data={data} size={37} />
                <p style={{ fontSize: t.f(13), color: t.label }}>
                  {translate("Biodata", data.meta.language)}
                </p>
              </div>
            </Block>
            <Stack gap={t.g(18)}>
              {groups
                .filter((group) => !inPanel.includes(group.id))
                .map((group) => (
                  <Group key={group.id} t={t} group={group} labelWidth={126} />
                ))}
            </Stack>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div data-page-margin={margin} style={sheet}>
      <PerPage>
        {(page) => (
          <Frame
            kind={spec.frame}
            accent={t.accent}
            metal={t.metal}
            paper={t.paper}
            page={page}
          />
        )}
      </PerPage>
      <div style={{ position: "relative", padding: margin }}>
        <Block>
          <Header t={t} data={data} />
        </Block>
        {spec.layout === "columns" && <Columns t={t} groups={groups} />}
        {spec.layout === "classic" && <Paired t={t} groups={groups} />}
        {spec.layout === "table" && (
          <Stack gap={t.g(7)}>
            {groups.map((group) => (
              <Group key={group.id} t={t} group={group} labelWidth={104} wide />
            ))}
          </Stack>
        )}
      </div>
    </div>
  );
}
