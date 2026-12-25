"use client";

import { Fragment, type CSSProperties, type ReactNode } from "react";
import {
  DENSITY,
  FONT_SCALE,
  FONT_STACK,
  shade,
  tint,
} from "@/lib/doc/design";
import type { ResumeData } from "@/lib/resume/types";
import {
  formatRange,
  hasCustomContent,
  hasEducationContent,
  hasExperienceContent,
  hasProjectContent,
  visibleBullets,
} from "@/lib/resume/derive";
import {
  Block,
  DocLink,
  PerPage,
  documentHeight,
  useDocument,
} from "@/templates/shared/document";
import type { ResumeSection, ResumeSpec } from "./types";

/* ------------------------------------------------------------------ */
/* Theme: everything a part needs to draw itself                       */
/* ------------------------------------------------------------------ */

interface Theme {
  spec: ResumeSpec;
  accent: string;
  ink: string;
  sub: string;
  faint: string;
  rule: string;
  head: string;
  /** Scaled font size. */
  f: (px: number) => number;
  /** Scaled spacing. */
  g: (px: number) => number;
  /** True when drawing on a dark or coloured sidebar. */
  inverted: boolean;
}

function createTheme(spec: ResumeSpec, data: ResumeData): Theme {
  const { accent, font, density } = data.meta;
  const body = font ?? spec.font;
  const step = DENSITY[density ?? "normal"];
  const base = ((spec.size ?? 12.3) / 10.6) * step.type * (FONT_SCALE[body] ?? 1);
  return {
    spec,
    accent: accent ?? spec.accent,
    ink: "#15171c",
    sub: "#3f434d",
    faint: "#6d727e",
    rule: "#d9dce3",
    head: FONT_STACK[font ?? spec.headFont ?? spec.font],
    f: (px) => Math.round(px * base * 100) / 100,
    g: (px) => Math.round(px * step.space * 10) / 10,
    inverted: false,
  };
}

function invert(t: Theme): Theme {
  return {
    ...t,
    accent: "#ffffff",
    ink: "#ffffff",
    sub: "rgba(255,255,255,0.86)",
    faint: "rgba(255,255,255,0.68)",
    rule: "rgba(255,255,255,0.24)",
    inverted: true,
  };
}

/* ------------------------------------------------------------------ */
/* Section headings                                                    */
/* ------------------------------------------------------------------ */

function Heading({ t, children }: { t: Theme; children: string }) {
  const base: CSSProperties = {
    fontFamily: t.head,
    fontSize: t.f(12.5),
    fontWeight: 700,
    lineHeight: 1.25,
    color: t.ink,
    breakAfter: "avoid",
  };
  const kind = t.spec.heading;

  if (kind === "rule") {
    return (
      <h2
        style={{
          ...base,
          color: t.accent,
          paddingBottom: t.g(4),
          borderBottom: `1px solid ${t.rule}`,
          marginBottom: t.g(9),
        }}
      >
        {children}
      </h2>
    );
  }
  if (kind === "ruleTop") {
    return (
      <h2
        style={{
          ...base,
          paddingTop: t.g(7),
          borderTop: `2px solid ${t.accent}`,
          marginBottom: t.g(8),
        }}
      >
        {children}
      </h2>
    );
  }
  if (kind === "caps") {
    return (
      <h2
        style={{
          ...base,
          fontSize: t.f(11),
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          paddingBottom: t.g(3),
          borderBottom: `1px solid ${t.ink}`,
          marginBottom: t.g(8),
        }}
      >
        {children}
      </h2>
    );
  }
  if (kind === "bar") {
    return (
      <h2
        style={{
          ...base,
          fontSize: t.f(13),
          borderLeft: `4px solid ${t.accent}`,
          paddingLeft: 10,
          marginBottom: t.g(9),
        }}
      >
        {children}
      </h2>
    );
  }
  if (kind === "filled") {
    return (
      <h2
        style={{
          ...base,
          fontSize: t.f(11.5),
          color: t.inverted ? t.ink : shade(t.accent, 0.15),
          background: t.inverted ? "rgba(255,255,255,0.14)" : tint(t.accent, 0.88),
          padding: `${t.g(4)}px 10px`,
          marginBottom: t.g(9),
        }}
      >
        {children}
      </h2>
    );
  }
  if (kind === "serif") {
    return (
      <h2
        style={{
          ...base,
          fontSize: t.f(17),
          fontWeight: 400,
          color: t.accent,
          marginBottom: t.g(7),
        }}
      >
        {children}
      </h2>
    );
  }
  if (kind === "smallcaps") {
    return (
      <h2
        style={{
          ...base,
          fontSize: t.f(14.5),
          fontWeight: 400,
          fontVariantCaps: "small-caps",
          letterSpacing: "0.02em",
          paddingBottom: 1,
          borderBottom: `0.8px solid ${t.ink}`,
          marginBottom: t.g(7),
        }}
      >
        {children}
      </h2>
    );
  }
  return (
    <h2 style={{ ...base, color: t.accent, marginBottom: t.g(7) }}>
      {children}
    </h2>
  );
}

/* ------------------------------------------------------------------ */
/* Entries                                                             */
/* ------------------------------------------------------------------ */

function Bullets({ t, items }: { t: Theme; items: string[] }) {
  if (!items.length) return null;
  return (
    <ul style={{ marginTop: t.g(4), paddingLeft: 14, listStyle: "disc" }}>
      {items.map((item, i) => (
        <li
          key={i}
          style={{
            fontSize: t.f(10.4),
            lineHeight: 1.5,
            color: t.sub,
            marginTop: i ? t.g(2.5) : 0,
            paddingLeft: 2,
          }}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function Entry({
  t,
  title,
  subtitle,
  aside,
  asideLink,
  text,
  bullets = [],
  narrow = false,
}: {
  t: Theme;
  title: string;
  subtitle?: string;
  aside?: string;
  asideLink?: string;
  text?: string;
  bullets?: string[];
  /** Sidebar entries stack the date under the title. */
  narrow?: boolean;
}) {
  const asideNode = asideLink ? (
    <DocLink value={asideLink} />
  ) : (
    aside || null
  );
  const asideStyle: CSSProperties = {
    fontSize: t.f(9.6),
    color: asideLink ? t.accent : t.faint,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: narrow ? "normal" : "nowrap",
    overflowWrap: "anywhere",
  };
  const dateInMargin = t.spec.layout === "timeline" && !narrow;

  const body = (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 16,
        }}
      >
        <h3
          style={{
            fontSize: t.f(11.4),
            fontWeight: 650,
            lineHeight: 1.35,
            color: t.ink,
          }}
        >
          {title}
        </h3>
        {!narrow && (!dateInMargin || asideLink) && asideNode && (
          <span style={asideStyle}>{asideNode}</span>
        )}
      </div>
      {subtitle && (
        <p
          style={{
            fontSize: t.f(10.4),
            lineHeight: 1.45,
            color: t.sub,
            fontStyle: t.spec.heading === "smallcaps" ? "italic" : "normal",
          }}
        >
          {subtitle}
        </p>
      )}
      {narrow && asideNode && <p style={asideStyle}>{asideNode}</p>}
      {text && (
        <p
          style={{
            marginTop: 2,
            fontSize: t.f(10.4),
            lineHeight: 1.5,
            color: t.sub,
          }}
        >
          {text}
        </p>
      )}
      <Bullets t={t} items={bullets} />
    </>
  );

  if (!dateInMargin) return body;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "132px 1fr" }}>
      <span style={{ ...asideStyle, color: t.faint, paddingTop: 2 }}>
        {asideLink ? "" : aside}
      </span>
      <div
        style={{
          position: "relative",
          borderLeft: `1.5px solid ${tint(t.accent, 0.68)}`,
          paddingLeft: 20,
          paddingBottom: t.g(4),
        }}
      >
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: -5.5,
            top: 4,
            width: 9.5,
            height: 9.5,
            borderRadius: "50%",
            background: "#fff",
            border: `2px solid ${t.accent}`,
          }}
        />
        {body}
      </div>
    </div>
  );
}

function Skills({
  t,
  skills,
  narrow,
}: {
  t: Theme;
  skills: string[];
  narrow: boolean;
}) {
  const kind = narrow && t.spec.skills === "columns" ? "list" : t.spec.skills;
  const text: CSSProperties = {
    fontSize: t.f(10.4),
    lineHeight: 1.6,
    color: t.sub,
  };
  if (kind === "inline") return <p style={text}>{skills.join(", ")}</p>;
  if (kind === "tags") {
    return (
      <ul style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
        {skills.map((skill) => (
          <li
            key={skill}
            style={{
              fontSize: t.f(9.8),
              lineHeight: 1.4,
              color: t.inverted ? t.ink : shade(t.accent, 0.2),
              background: t.inverted
                ? "rgba(255,255,255,0.15)"
                : tint(t.accent, 0.9),
              padding: "3px 9px",
              borderRadius: 4,
            }}
          >
            {skill}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul
      style={
        kind === "columns"
          ? {
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              columnGap: 18,
            }
          : undefined
      }
    >
      {skills.map((skill) => (
        <li key={skill} style={{ ...text, lineHeight: 1.7 }}>
          {skill}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

const join = (parts: string[], separator = ", ") =>
  parts
    .map((part) => part.trim())
    .filter(Boolean)
    .join(separator);

interface BuiltSection {
  key: string;
  title: string;
  items: ReactNode[];
  gap: number;
}

function buildSections(
  t: Theme,
  data: ResumeData,
  key: ResumeSection,
  narrow: boolean
): BuiltSection[] {
  switch (key) {
    case "summary": {
      const summary = data.summary.trim();
      if (!summary) return [];
      return [
        {
          key,
          title: "Summary",
          gap: 0,
          items: [
            <p
              key="summary"
              style={{ fontSize: t.f(10.6), lineHeight: 1.55, color: t.sub }}
            >
              {summary}
            </p>,
          ],
        },
      ];
    }
    case "experience": {
      const items = data.experience.filter(hasExperienceContent);
      if (!items.length) return [];
      return [
        {
          key,
          title: "Experience",
          gap: 12,
          items: items.map((item) => {
            const org = join([item.company, item.location]);
            const role = item.role.trim();
            const orgFirst = t.spec.lead === "org" && org;
            return (
              <Entry
                key={item.id}
                t={t}
                narrow={narrow}
                title={(orgFirst ? org : role) || org}
                subtitle={orgFirst ? role : role ? org : ""}
                aside={formatRange(item.startDate, item.endDate, item.current)}
                bullets={visibleBullets(item.bullets)}
              />
            );
          }),
        },
      ];
    }
    case "projects": {
      const items = data.projects.filter(hasProjectContent);
      if (!items.length) return [];
      return [
        {
          key,
          title: "Projects",
          gap: 11,
          items: items.map((item) => (
            <Entry
              key={item.id}
              t={t}
              narrow={narrow}
              title={item.name.trim() || "Project"}
              asideLink={item.link.trim()}
              text={item.description.trim()}
              bullets={visibleBullets(item.bullets)}
            />
          )),
        },
      ];
    }
    case "education": {
      const items = data.education.filter(hasEducationContent);
      if (!items.length) return [];
      return [
        {
          key,
          title: "Education",
          gap: 10,
          items: items.map((item) => {
            const school = join([item.institution, item.location]);
            const degree = item.degree.trim();
            return (
              <Entry
                key={item.id}
                t={t}
                narrow={narrow}
                title={degree || school}
                subtitle={join([degree ? school : "", item.score])}
                aside={formatRange(item.startDate, item.endDate, false)}
              />
            );
          }),
        },
      ];
    }
    case "skills": {
      const skills = data.skills.map((s) => s.trim()).filter(Boolean);
      if (!skills.length) return [];
      return [
        {
          key,
          title: "Skills",
          gap: 0,
          items: [<Skills key="skills" t={t} skills={skills} narrow={narrow} />],
        },
      ];
    }
    default:
      return (data.custom ?? []).filter(hasCustomContent).map((section) => {
        const items = visibleBullets(section.items);
        return {
          key: section.id,
          title: section.title.trim() || "Additional",
          gap: 0,
          items: [
            items.length === 1 || narrow ? (
              <div key="text">
                {items.map((item, i) => (
                  <p
                    key={i}
                    style={{
                      fontSize: t.f(10.4),
                      lineHeight: 1.6,
                      color: t.sub,
                    }}
                  >
                    {item}
                  </p>
                ))}
              </div>
            ) : (
              <Bullets key="list" t={t} items={items} />
            ),
          ],
        };
      });
  }
}

function Sections({
  t,
  data,
  keys,
  narrow = false,
}: {
  t: Theme;
  data: ResumeData;
  keys: ResumeSection[];
  narrow?: boolean;
}) {
  const sections = keys.flatMap((key) => buildSections(t, data, key, narrow));
  const gutter = t.spec.layout === "gutter" && !narrow;

  return sections.map((section, index) => (
    <section
      key={section.key}
      style={{
        marginTop: index ? t.g(narrow ? 19 : 18) : 0,
        ...(gutter
          ? {
              display: "grid",
              gridTemplateColumns: "132px 1fr",
              columnGap: 22,
              borderTop: `1px solid ${t.rule}`,
              paddingTop: t.g(13),
            }
          : null),
      }}
    >
      {gutter && (
        <Block>
          <Heading t={t}>{section.title}</Heading>
        </Block>
      )}
      <div style={{ minWidth: 0 }}>
        {section.items.map((item, i) => (
          <Fragment key={i}>
            {i > 0 && <div style={{ height: t.g(section.gap) }} />}
            <Block>
              {i === 0 && !gutter && (
                <Heading t={t}>{section.title}</Heading>
              )}
              {item}
            </Block>
          </Fragment>
        ))}
      </div>
    </section>
  ));
}

/* ------------------------------------------------------------------ */
/* Headers                                                             */
/* ------------------------------------------------------------------ */

function contactItems(data: ResumeData): { key: string; node: ReactNode }[] {
  const { email, phone, location, links } = data.contact;
  return [
    ...[email, phone, location]
      .filter((value) => value.trim())
      .map((value) => ({ key: value, node: <DocLink value={value} /> })),
    ...links
      .filter((link) => link.url.trim())
      .map((link) => ({ key: link.id, node: <DocLink value={link.url} /> })),
  ];
}

function ContactLine({
  t,
  data,
  center = false,
}: {
  t: Theme;
  data: ResumeData;
  center?: boolean;
}) {
  const items = contactItems(data);
  if (!items.length) return null;
  return (
    <p
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: center ? "center" : "flex-start",
        columnGap: 14,
        rowGap: 1,
        fontSize: t.f(9.9),
        lineHeight: 1.6,
        color: t.sub,
      }}
    >
      {items.map((item) => (
        <span key={item.key}>{item.node}</span>
      ))}
    </p>
  );
}

function ContactStack({
  t,
  data,
  align = "left",
}: {
  t: Theme;
  data: ResumeData;
  align?: "left" | "right";
}) {
  return (
    <div
      style={{
        textAlign: align,
        fontSize: t.f(9.9),
        lineHeight: 1.65,
        color: t.sub,
        overflowWrap: "anywhere",
      }}
    >
      {contactItems(data).map((item) => (
        <p key={item.key}>{item.node}</p>
      ))}
    </div>
  );
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "YN";
  return `${words[0][0]}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase();
}

function Name({
  t,
  data,
  size,
  style,
}: {
  t: Theme;
  data: ResumeData;
  size: number;
  style?: CSSProperties;
}) {
  const name = data.contact.fullName.trim();
  return (
    <h1
      style={{
        fontFamily: t.head,
        fontSize: t.f(size),
        fontWeight: 700,
        lineHeight: 1.1,
        letterSpacing: "-0.015em",
        color: t.ink,
        opacity: name ? 1 : 0.4,
        overflowWrap: "anywhere",
        ...style,
      }}
    >
      {name || "Your Name"}
    </h1>
  );
}

function JobTitle({
  t,
  data,
  style,
}: {
  t: Theme;
  data: ResumeData;
  style?: CSSProperties;
}) {
  const title = data.contact.title.trim();
  if (!title) return null;
  return (
    <p
      style={{
        fontSize: t.f(12.4),
        lineHeight: 1.4,
        fontWeight: 500,
        color: t.accent,
        ...style,
      }}
    >
      {title}
    </p>
  );
}

function Header({
  t,
  data,
  margin,
}: {
  t: Theme;
  data: ResumeData;
  margin: number;
}) {
  const serif = t.spec.headFont === "instrument";
  const light: CSSProperties | undefined = serif
    ? { fontWeight: 400, letterSpacing: "-0.01em" }
    : undefined;

  switch (t.spec.header) {
    case "split":
      return (
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 28,
            marginBottom: t.g(20),
          }}
        >
          <div style={{ minWidth: 0 }}>
            <Name t={t} data={data} size={29} style={light} />
            <JobTitle t={t} data={data} style={{ marginTop: 3 }} />
          </div>
          <div style={{ flexShrink: 0, maxWidth: 260 }}>
            <ContactStack t={t} data={data} align="right" />
          </div>
        </header>
      );
    case "center":
      return (
        <header style={{ textAlign: "center", marginBottom: t.g(16) }}>
          <Name t={t} data={data} size={serif ? 38 : 26} style={light} />
          <JobTitle
            t={t}
            data={data}
            style={{ marginTop: 2, color: serif ? t.accent : t.sub }}
          />
          <div style={{ marginTop: 5 }}>
            <ContactLine t={t} data={data} center />
          </div>
        </header>
      );
    case "banner": {
      const on = invert(t);
      return (
        <header
          style={{
            margin: `-${margin}px -${margin}px ${t.g(24)}px`,
            padding: `${t.g(38)}px ${margin}px ${t.g(26)}px`,
            background: shade(t.accent, 0.12),
          }}
        >
          <Name t={on} data={data} size={34} style={light} />
          <JobTitle t={on} data={data} style={{ margin: "3px 0 9px" }} />
          <ContactLine t={on} data={data} />
        </header>
      );
    }
    case "block":
      return (
        <header
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: 24,
            margin: `-${margin}px -${margin}px ${t.g(24)}px`,
            padding: `${t.g(40)}px ${margin}px ${t.g(22)}px`,
            background: tint(t.accent, 0.9),
            borderBottom: `5px solid ${t.accent}`,
          }}
        >
          <div style={{ minWidth: 0, alignSelf: "end" }}>
            <Name t={t} data={data} size={34} style={light} />
            <JobTitle t={t} data={data} style={{ marginTop: 3 }} />
          </div>
          <ContactStack t={t} data={data} align="right" />
        </header>
      );
    case "monogram":
      return (
        <header
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginBottom: t.g(22),
          }}
        >
          <span
            aria-hidden
            style={{
              width: 62,
              height: 62,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              background: t.accent,
              color: "#fff",
              fontFamily: t.head,
              fontSize: 25,
              fontWeight: 700,
              borderRadius: 14,
            }}
          >
            {initials(data.contact.fullName)}
          </span>
          <div style={{ minWidth: 0 }}>
            <Name t={t} data={data} size={27} style={light} />
            <JobTitle t={t} data={data} style={{ margin: "1px 0 3px" }} />
            <ContactLine t={t} data={data} />
          </div>
        </header>
      );
    case "oversize":
      return (
        <header style={{ marginBottom: t.g(26) }}>
          <Name
            t={t}
            data={data}
            size={52}
            style={{ letterSpacing: "-0.035em", lineHeight: 0.98, ...light }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 28,
              marginTop: t.g(14),
              paddingTop: t.g(10),
              borderTop: `3px solid ${t.accent}`,
            }}
          >
            <JobTitle t={t} data={data} style={{ color: t.ink }} />
            <div style={{ maxWidth: 420 }}>
              <ContactLine t={t} data={data} />
            </div>
          </div>
        </header>
      );
    default:
      return (
        <header style={{ marginBottom: t.g(17) }}>
          <Name t={t} data={data} size={25} style={light} />
          <JobTitle t={t} data={data} style={{ margin: "2px 0 4px" }} />
          <ContactLine t={t} data={data} />
        </header>
      );
  }
}

/* ------------------------------------------------------------------ */
/* The document                                                        */
/* ------------------------------------------------------------------ */

const DEFAULT_ORDER: ResumeSection[] = [
  "summary",
  "experience",
  "projects",
  "education",
  "skills",
  "custom",
];

export function ResumeDocument({
  spec,
  data,
}: {
  spec: ResumeSpec;
  data: ResumeData;
}) {
  const { pages } = useDocument();
  const t = createTheme(spec, data);
  const margin = spec.margin ?? 54;
  const order = spec.order ?? DEFAULT_ORDER;
  const font = data.meta.font ?? spec.font;

  const sheet: CSSProperties = {
    position: "relative",
    width: "100%",
    minHeight: documentHeight(pages),
    background: "#ffffff",
    color: t.ink,
    fontFamily: FONT_STACK[font],
    fontSynthesisWeight: "none",
  };

  if (spec.layout !== "sidebar" || !spec.sidebar) {
    return (
      <div data-page-margin={44} style={{ ...sheet, padding: margin }}>
        <Block>
          <Header t={t} data={data} margin={margin} />
        </Block>
        <Sections t={t} data={data} keys={order} />
      </div>
    );
  }

  const { side, width, tone, sections, identity } = spec.sidebar;
  const filled = tone === "dark" || tone === "accent";
  const sideTheme = filled ? invert(t) : t;
  const background = {
    dark: `color-mix(in srgb, ${t.accent} 22%, #14161c)`,
    accent: shade(t.accent, 0.12),
    tint: tint(t.accent, 0.92),
    line: "transparent",
  }[tone];

  const aside = (
    <aside
      style={{
        width,
        flexShrink: 0,
        padding: identity
          ? "44px 24px"
          : side === "left"
            ? `0 0 40px ${margin}px`
            : `0 ${margin}px 40px 0`,
        position: "relative",
      }}
    >
      {identity && (
        <Block>
          <div style={{ marginBottom: t.g(22) }}>
            <Name t={sideTheme} data={data} size={25} />
            <JobTitle
              t={sideTheme}
              data={data}
              style={{ margin: `4px 0 ${t.g(16)}px` }}
            />
            <ContactStack t={sideTheme} data={data} />
          </div>
        </Block>
      )}
      <Sections t={sideTheme} data={data} keys={sections} narrow />
    </aside>
  );
  const main = (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        position: "relative",
        padding: identity
          ? "44px 38px"
          : side === "left"
            ? `0 ${margin}px 40px 28px`
            : `0 28px 40px ${margin}px`,
      }}
    >
      <Sections
        t={t}
        data={data}
        keys={order.filter((key) => !sections.includes(key))}
      />
    </div>
  );

  return (
    <div data-page-margin={44} style={sheet}>
      {tone !== "line" && identity && (
        <PerPage>
          {() => (
            <div
              style={{
                position: "absolute",
                [side]: 0,
                width,
                height: "100%",
                background,
              }}
            />
          )}
        </PerPage>
      )}
      {!identity && (
        <Block>
          <div style={{ padding: `${margin}px ${margin}px 0` }}>
            <Header t={t} data={data} margin={margin} />
          </div>
        </Block>
      )}
      <div style={{ display: "flex" }}>
        {side === "left" ? aside : main}
        {side === "left" ? main : aside}
      </div>
    </div>
  );
}
