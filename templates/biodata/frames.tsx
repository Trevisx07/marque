import { A4_HEIGHT as H, A4_WIDTH as W } from "@/lib/doc/paginate";
import type { BiodataSpec } from "./types";

/*
 * Page furniture drawn from Indian craft: temple saree borders, Patola
 * weaves, jaali lattice, phulkari stitches and jharokha arches. Everything
 * is generated as vector paths, so it stays sharp in the PDF.
 */

interface FrameProps {
  accent: string;
  metal: string;
  paper: string;
  page: number;
}

/** Clear space each frame needs, so text never touches it. */
export const FRAME_MARGIN: Record<BiodataSpec["frame"], number> = {
  none: 52,
  double: 62,
  mandala: 60,
  arch: 66,
  lattice: 70,
  temple: 68,
  patola: 66,
  stitch: 66,
  edge: 58,
};

const steps = (length: number, unit: number) => {
  const count = Math.round(length / unit);
  const size = length / count;
  return Array.from({ length: count }, (_, i) => ({ x: i * size, size }));
};

/** Row of temple spires, as woven on a Kanjivaram border. */
const spires = (length: number, unit: number, height: number) =>
  steps(length, unit)
    .map(
      ({ x, size }) =>
        `M${x} 0L${x + size / 2} ${height}L${x + size} 0Z`
    )
    .join("");

/** Stepped diamonds, as in a Patola weave. */
const weave = (length: number, unit: number) =>
  steps(length, unit)
    .map(({ x, size }) => {
      const s = size / 8;
      const at = (a: number, b: number) => `${x + a * s} ${b * s}`;
      return `M${at(3, 0)}H${x + 5 * s}V${s}H${x + 6 * s}V${2 * s}H${x + 7 * s}V${3 * s}H${x + 8 * s}V${5 * s}H${x + 7 * s}V${6 * s}H${x + 6 * s}V${7 * s}H${x + 5 * s}V${8 * s}H${x + 3 * s}V${7 * s}H${x + 2 * s}V${6 * s}H${x + s}V${5 * s}H${x}V${3 * s}H${x + s}V${2 * s}H${x + 2 * s}V${s}H${x + 3 * s}Z M${at(4, 2)}L${at(6, 4)}L${at(4, 6)}L${at(2, 4)}Z`;
    })
    .join("");

/** Interlaced lattice squares, as in a carved stone jaali. */
const lattice = (length: number, unit: number) =>
  steps(length, unit)
    .map(({ x, size }) => {
      const m = size / 2;
      const q = size / 5;
      return `M${x} ${m}L${x + m} 0L${x + size} ${m}L${x + m} ${size}Z M${x + q} ${q}H${x + size - q}V${size - q}H${x + q}Z`;
    })
    .join("");

/** Slanted phulkari stitches forming small diamonds. */
const stitches = (length: number, unit: number) =>
  steps(length, unit)
    .map(({ x, size }) => {
      const m = size / 2;
      return [0.2, 0.45, 0.7]
        .map((k) => {
          const d = m * (1 - k);
          return `M${x + m - d} ${m}L${x + m} ${m - d}M${x + m} ${m - d}L${x + m + d} ${m}M${x + m + d} ${m}L${x + m} ${m + d}M${x + m} ${m + d}L${x + m - d} ${m}`;
        })
        .join("");
    })
    .join("");

/** One petal pointing up, base at the origin. */
const petal = (length: number, width: number) =>
  `M0 0C${width} ${-length * 0.35} ${width * 0.8} ${-length * 0.75} 0 ${-length}C${-width * 0.8} ${-length * 0.75} ${-width} ${-length * 0.35} 0 0Z`;

function Mandala({
  x,
  y,
  accent,
  metal,
}: {
  x: number;
  y: number;
  accent: string;
  metal: string;
}) {
  const rings = [
    { inner: 128, length: 50, width: 21, count: 24, color: metal, fill: 0.08 },
    { inner: 84, length: 46, width: 17, count: 20, color: accent, fill: 0.12 },
    { inner: 44, length: 42, width: 14, count: 14, color: metal, fill: 0.16 },
    { inner: 0, length: 44, width: 11, count: 12, color: accent, fill: 0.2 },
  ];
  return (
    <g transform={`translate(${x} ${y})`} fill="none">
      {rings.map((ring) => (
        <g key={ring.inner} stroke={ring.color} strokeWidth={1}>
          {Array.from({ length: ring.count }, (_, i) => (
            <path
              key={i}
              d={petal(ring.length, ring.width)}
              fill={ring.color}
              fillOpacity={ring.fill}
              transform={`rotate(${(360 / ring.count) * i}) translate(0 ${-ring.inner})`}
            />
          ))}
          <circle r={ring.inner + 2} strokeOpacity={0.6} />
        </g>
      ))}
      <circle r={184} stroke={metal} strokeWidth={0.8} strokeDasharray="1 5" strokeLinecap="round" />
    </g>
  );
}

/** Draws the same band along all four edges. */
function Border({
  draw,
  inset,
  band,
  children,
}: {
  draw: (length: number) => string;
  inset: number;
  band: number;
  children: (d: string, key: string, transform: string) => React.ReactNode;
}) {
  const across = W - inset * 2;
  const down = H - inset * 2 - band * 2;
  const horizontal = draw(across);
  const vertical = draw(down);
  return (
    <>
      {children(horizontal, "top", `translate(${inset} ${inset})`)}
      {children(horizontal, "bottom", `translate(${inset} ${H - inset - band})`)}
      {children(
        vertical,
        "left",
        `translate(${inset + band} ${inset + band}) rotate(90)`
      )}
      {children(
        vertical,
        "right",
        `translate(${W - inset} ${inset + band}) rotate(90)`
      )}
    </>
  );
}

const rect = (inset: number) => ({
  x: inset,
  y: inset,
  width: W - inset * 2,
  height: H - inset * 2,
});

const ARCH = `M30 ${H - 30}V236C30 168 74 150 128 138C150 112 200 108 236 104C262 78 330 82 ${W / 2} 34C${W - 330} 82 ${W - 262} 78 ${W - 236} 104C${W - 200} 108 ${W - 150} 112 ${W - 128} 138C${W - 74} 150 ${W - 30} 168 ${W - 30} 236V${H - 30}Z`;

export function Frame({
  kind,
  accent,
  metal,
  paper,
  page,
}: FrameProps & { kind: BiodataSpec["frame"] }) {
  if (kind === "none") return null;
  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      fill="none"
      style={{ display: "block" }}
    >
      {kind === "double" && (
        <>
          <rect {...rect(22)} stroke={accent} strokeWidth={3} />
          <rect {...rect(30)} stroke={metal} strokeWidth={1} />
          {[
            [36, 36, 0],
            [W - 36, 36, 90],
            [W - 36, H - 36, 180],
            [36, H - 36, 270],
          ].map(([x, y, turn]) => (
            <g key={turn} transform={`translate(${x} ${y}) rotate(${turn})`}>
              {[0, 45, 90].map((angle) => (
                <path
                  key={angle}
                  d={petal(angle === 45 ? 34 : 26, 8)}
                  transform={`translate(2 2) rotate(${90 + angle})`}
                  fill={metal}
                  fillOpacity={0.22}
                  stroke={metal}
                />
              ))}
            </g>
          ))}
        </>
      )}
      {kind === "mandala" && (
        <>
          <Mandala x={0} y={0} accent={accent} metal={metal} />
          <Mandala x={W} y={H} accent={accent} metal={metal} />
        </>
      )}
      {kind === "arch" &&
        (page === 0 ? (
          <>
            <path
              d={`M0 0H${W}V${H}H0Z ${ARCH}`}
              fill={accent}
              fillRule="evenodd"
            />
            <path d={ARCH} stroke={metal} strokeWidth={2} />
            <path
              d={ARCH}
              stroke={metal}
              strokeWidth={0.8}
              transform={`translate(${W * 0.011} ${H * 0.009}) scale(0.978 0.984)`}
            />
          </>
        ) : (
          <>
            <path
              d={`M0 0H${W}V${H}H0Z M30 30V${H - 30}H${W - 30}V30Z`}
              fill={accent}
              fillRule="evenodd"
            />
            <rect {...rect(30)} stroke={metal} strokeWidth={2} />
          </>
        ))}
      {kind === "lattice" && (
        <>
          <rect {...rect(19)} stroke={metal} strokeWidth={1.4} />
          <Border inset={24} band={20} draw={(n) => lattice(n, 20)}>
            {(d, key, transform) => (
              <path
                key={key}
                d={d}
                transform={transform}
                stroke={metal}
                strokeWidth={0.9}
              />
            )}
          </Border>
          <rect {...rect(49)} stroke={metal} strokeWidth={1.4} />
        </>
      )}
      {kind === "temple" && (
        <>
          <rect width={W} height={26} fill={accent} />
          <rect y={H - 26} width={W} height={26} fill={accent} />
          <rect y={29} width={W} height={2.5} fill={metal} />
          <rect y={H - 31.5} width={W} height={2.5} fill={metal} />
          <path d={spires(W, 22, 17)} transform="translate(0 31)" fill={accent} />
          <path
            d={spires(W, 22, 17)}
            transform={`translate(0 ${H - 31}) scale(1 -1)`}
            fill={accent}
          />
          <path d={weave(W, 16)} transform="translate(0 5)" fill={metal} fillRule="evenodd" />
          <path
            d={weave(W, 16)}
            transform={`translate(0 ${H - 21})`}
            fill={metal}
            fillRule="evenodd"
          />
        </>
      )}
      {kind === "patola" && (
        <>
          <path
            d={`M14 14H${W - 14}V${H - 14}H14Z M46 46V${H - 46}H${W - 46}V46Z`}
            fill={accent}
            fillRule="evenodd"
          />
          <Border inset={18} band={24} draw={(n) => weave(n, 24)}>
            {(d, key, transform) => (
              <path
                key={key}
                d={d}
                transform={transform}
                fill={key === "top" || key === "bottom" ? metal : paper}
                fillRule="evenodd"
              />
            )}
          </Border>
        </>
      )}
      {kind === "stitch" && (
        <Border inset={20} band={28} draw={(n) => stitches(n, 28)}>
          {(d, key, transform) => (
            <path
              key={key}
              d={d}
              transform={transform}
              stroke={key === "top" || key === "bottom" ? accent : metal}
              strokeWidth={2.2}
            />
          )}
        </Border>
      )}
      {kind === "edge" && (
        <>
          <rect width={14} height={H} fill={accent} />
          <rect x={18} width={2} height={H} fill={metal} />
        </>
      )}
    </svg>
  );
}
