// PROTOTYPE: the isometric drafting kit Jin's "Build factory" and "Pro-Link guide" drawings use.
// One rule draws everything: screen x = ox + (x - y), screen y = oy + (x + y) / 2 - z.
// Colours are CSS variables (--d-*), so a drawing follows the ink or paper look.

import type { ReactNode } from "react";

export type Origin = [number, number];
export const iso = ([ox, oy]: Origin, x: number, y: number, z = 0): [number, number] => [ox + (x - y), oy + (x + y) / 2 - z];
const r2 = (n: number) => Math.round(n * 100) / 100;
export const pts = (o: Origin, list: [number, number, number?][]) =>
  list.map(([x, y, z]) => iso(o, x, y, z ?? 0).map(r2).join(" ")).join(" L ");
export const face = (o: Origin, list: [number, number, number?][]) => `M ${pts(o, list)} Z`;

export type Tone = "plain" | "accent" | "mint" | "green" | "soil" | "cream" | "glass" | "ghost";
const TONES: Record<Tone, [top: string, left: string, right: string, line: string]> = {
  plain: ["var(--d-top)", "var(--d-side)", "var(--d-dark)", "var(--d-line)"],
  accent: ["var(--d-accent)", "var(--d-accent-side)", "var(--d-accent-dark)", "var(--d-line)"],
  mint: ["var(--d-mint)", "var(--d-mint-side)", "var(--d-mint-dark)", "var(--d-line)"],
  green: ["#2c6a45", "#7a5c3e", "#5d452e", "#0b1c13"],
  soil: ["#7a5c3e", "#5d452e", "#4a3623", "#f3f1ec"],
  cream: ["#f5efdf", "#ded5bf", "#b9af97", "#0b1c13"],
  glass: ["var(--d-glass)", "var(--d-glass)", "var(--d-glass)", "var(--d-accent)"],
  ghost: ["var(--d-focal)", "var(--d-side)", "var(--d-dark)", "var(--d-accent)"],
};

type BoxProps = { o: Origin; x: number; y: number; w: number; d: number; h: number; z?: number; tone?: Tone };

/** A block: x, y is its far corner; w runs down-right, d down-left, h up. */
export function Box({ o, x, y, w, d, h, z = 0, tone = "plain" }: BoxProps) {
  const [top, left, right, line] = TONES[tone];
  const t = z + h;
  return (
    <g stroke={line} strokeWidth="1" strokeLinejoin="round">
      <path d={face(o, [[x, y + d, t], [x + w, y + d, t], [x + w, y + d, z], [x, y + d, z]])} fill={left} />
      <path d={face(o, [[x + w, y, t], [x + w, y + d, t], [x + w, y + d, z], [x + w, y, z]])} fill={right} />
      <path d={face(o, [[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]])} fill={top} />
    </g>
  );
}

/** A square plate with rounded corners, as each pulled-apart layer is drawn. */
export function Plate({ o, size, t, r = 12, tone = "plain" }: { o: Origin; size: number; t: number; r?: number; tone?: Tone }) {
  const [top, side, , line] = TONES[tone];
  const [ox, oy] = o;
  const L = ox - size, R = ox + size, mid = oy + size / 2, tip = r * (2 - Math.SQRT2);
  const a = `A ${r2(r * Math.SQRT2)} ${r2((r * Math.SQRT2) / 2)} 0 0 1`;
  const ring = `M ${L + tip} ${mid} ${a} ${L + r} ${mid - r / 2} L ${ox - r} ${oy + r / 2} ${a} ${ox + r} ${oy + r / 2} L ${R - r} ${mid - r / 2} ${a} ${R - tip} ${mid}`;
  const bottom = (dy: number) => `${a} ${R - r} ${mid + r / 2 + dy} L ${ox + r} ${oy + size - r / 2 + dy} ${a} ${ox - r} ${oy + size - r / 2 + dy} L ${L + r} ${mid + r / 2 + dy} ${a} ${L + tip} ${mid + dy} Z`;
  return (
    <g strokeLinejoin="round">
      <path d={`${ring} L ${R - tip} ${mid + t} ${bottom(t)}`} fill={side} stroke={line} strokeWidth="1.2" />
      <path d={`${ring} ${bottom(0)}`} fill={top} stroke={line} strokeWidth="1.2" />
    </g>
  );
}

/** A name on a small dark slip, as the drawings label things. */
export function Slip({ x, y, name, note, w, hot }: { x: number; y: number; name: string; note?: string; w: number; hot?: boolean }) {
  return (
    <g className="slip">
      <rect x={x - w * 0.62} y={y - 24} width={w * 1.24} height={note ? 48 : 28} rx="4" fill="var(--d-bg)" stroke={hot ? "var(--d-accent)" : "var(--d-hair)"} />
      <text x={x} y={y - 4} textAnchor="middle" fill="var(--d-ink)" fontSize="17.5" fontWeight="600">{name}</text>
      {note && <text x={x} y={y + 15} textAnchor="middle" fill={hot ? "var(--d-accent)" : "var(--d-mut)"} fontSize="13.5" className="mono">{note}</text>}
    </g>
  );
}

export function Tree({ x, y, r = 14 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <ellipse cx={x + 4} cy={y + 1} rx={r} ry={r * 0.42} fill="rgba(8,24,15,.35)" />
      <path d={`M ${x} ${y} v ${-r * 0.8}`} stroke="#6d4f33" strokeWidth={r * 0.27} />
      <circle cx={x} cy={y - r * 1.6} r={r} fill="#1f5c3a" stroke="#0b1c13" />
      <circle cx={x - r * 0.27} cy={y - r * 1.87} r={r * 0.6} fill="#33804f" />
    </g>
  );
}

export function Ball({ x, y, r = 7.5 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke="#0b1c13" />
      {[[-0.35, -0.3], [0.15, -0.45], [-0.1, 0], [0.4, 0], [0.1, 0.4], [-0.45, 0.25]].map(([a, b]) => (
        <circle key={`${a}${b}`} cx={x + a * r} cy={y + b * r} r={r * 0.12} fill="#b9c4ba" />
      ))}
    </g>
  );
}

export function Flag({ x, y, n, h = 56, hot }: { x: number; y: number; n?: number; h?: number; hot?: boolean }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx="5" ry="2.6" fill="#0b1c13" />
      <path d={`M ${x} ${y} v ${-h}`} stroke="#f5efdf" strokeWidth="2" />
      <path d={`M ${x} ${y - h} h 25 l -6 9 l 6 9 h -25 Z`} fill={hot ? "#ffab73" : "#f5efdf"} stroke="#0b1c13" strokeWidth=".8" />
      {n !== undefined && <text x={x + 9.5} y={y - h + 14} textAnchor="middle" fill="#10180f" fontSize="13" fontWeight="600">{n}</text>}
    </g>
  );
}

export type Layer = { id: string; name: string; note: string; tone?: Tone; hot?: boolean; decor?: (o: Origin) => ReactNode };
