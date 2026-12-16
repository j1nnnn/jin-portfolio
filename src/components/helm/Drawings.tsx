"use client";

// PROTOTYPE: Jin's two working drawings, redrawn live from the same coordinates. Private details are left
// out at the source: no machine links or network names, no folder names, and the coach is only "the coach".

import { useEffect, useRef, useState } from "react";
import { Ball, Box, face, Flag, iso, Plate, pts, Slip, Tree, type Layer, type Origin } from "./iso";
import s from "./drawings.module.css";

const SIZE = 208;

/** Layers that rest on each other, with a slider that pulls them apart. */
function PulledApart({ layers, title, desc }: { layers: Layer[]; title: string; desc: string }) {
  const [gap, setGap] = useState(0);
  const [on, setOn] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // It opens by itself the first time it's seen, so the visitor knows it can.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setGap(100);
    }, { threshold: 0.45 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  const n = layers.length;
  const top = 60;
  return (
    <div className={s.sheet} ref={box}>
      <div className={s.scroll}>
        <svg viewBox="84 44 764 740" role="img" aria-label={`${title}. ${desc}`} className={s.svg}>
          {layers.map((l, i) => {
            const open = top + (n - 1 - i) * 116;
            const shut = top + 200 + (n - 1 - i) * 18;
            const o: Origin = [300, 0];
            const y = shut + ((open - shut) * gap) / 100;
            return (
              <g key={l.id} className={s.layer} style={{ transform: `translateY(${y}px)`, opacity: on && on !== l.id ? 0.35 : 1 }} onPointerEnter={() => setOn(l.id)} onPointerLeave={() => setOn(null)}>
                <Plate o={o} size={SIZE} t={16} tone={l.tone ?? (l.hot ? "ghost" : "plain")} />
                {l.decor?.(o)}
                <g style={{ opacity: Math.max(0, (gap - 45) / 55) }}>
                  <path d={`M 503 ${SIZE / 2 + 8} H 566`} stroke={l.hot ? "var(--d-accent)" : "var(--d-hair)"} />
                  <circle cx="501" cy={SIZE / 2 + 8} r="3" fill={l.hot ? "var(--d-accent)" : "var(--d-ink)"} />
                  <text x="578" y={SIZE / 2 + 6} fill="var(--d-ink)" fontSize="26" fontWeight="600" className="name">{l.name}</text>
                  <text x="578" y={SIZE / 2 + 30} fill={l.hot ? "var(--d-accent)" : "var(--d-mut)"} fontSize="15.5" className="mono">{l.note}</text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
      <label className={s.slider}>
        <span>Pull the layers apart</span>
        <input type="range" min="0" max="100" value={gap} onChange={(e) => setGap(+e.target.value)} />
      </label>
    </div>
  );
}

const shade = (o: Origin, x: number, y: number, w: number, d: number, k = 0.16) => (
  <path key={`${x}-${y}`} d={face(o, [[x, y], [x + w, y], [x + w, y + d], [x, y + d]])} fill="var(--d-ink)" opacity={k} />
);

const FACTORY_LAYERS: Layer[] = [
  { id: "home", name: "Home", note: "my rules, guards and skills", decor: (o) => [0, 1, 2, 3, 4].map((i) => shade(o, 24 + i * 4, 24 + i * 32, i % 2 ? 136 : 160, 8)) },
  { id: "machine", name: "The machine", note: "a desktop that does the work", decor: (o) => [shade(o, 24, 24, 104, 104), shade(o, 144, 24, 48, 168), shade(o, 24, 144, 104, 48)] },
  {
    id: "sandbox", name: "Sandbox", note: "sealed, one project folder",
    decor: (o) => (<><path d={face(o, [[20, 20], [188, 20], [188, 188], [20, 188]])} fill="none" stroke="var(--d-ink)" strokeDasharray="5 4" opacity=".6" />{shade(o, 64, 64, 80, 80)}</>),
  },
  {
    id: "team", name: "Team", note: "12 agents, led by one", hot: true,
    decor: (o) => Array.from({ length: 12 }, (_, i) => <Box key={i} o={o} x={20 + (i % 4) * 44} y={28 + Math.floor(i / 4) * 56} w={28} d={32} h={20} tone={i === 5 ? "accent" : "plain"} />),
  },
  { id: "tickets", name: "Tickets", note: "approved by me first", decor: (o) => Array.from({ length: 8 }, (_, i) => shade(o, 18 + Math.floor(i / 3) * 60, 18 + (i % 3) * 56, 44, 40, 0.2)) },
];

// The team's floor: [x0, y0, x1, y1] in the drawing's own units. Order is far to near.
const WALLS = "0 0 486 6|0 6 6 320|6 160 50 166|160 6 166 52|160 112 166 160|110 160 210 166|320 6 326 52|320 112 326 160|270 160 370 166|430 160 480 166|160 166 166 212|160 272 166 320|320 166 326 212|320 272 326 320|480 6 486 320|0 320 486 326".split("|").map((r) => r.split(" ").map(Number));
const DESKS: [number, number, RoomId][] = [[24, 24, "plan"], [68, 24, "plan"], [184, 24, "build"], [228, 24, "build"], [272, 24, "build"], [344, 24, "review"], [388, 24, "review"], [24, 184, "improve"], [68, 184, "improve"], [184, 184, "lead"], [344, 184, "ship"], [388, 184, "ship"]];
type RoomId = "plan" | "build" | "review" | "improve" | "lead" | "ship";
const ROOMS: { id: RoomId; at: [number, number]; name: string; note: string; w: number }[] = [
  { id: "plan", at: [88, 106], name: "Plan: 2", note: "grill, spec, tickets", w: 156 },
  { id: "build", at: [248, 106], name: "Build: 3", note: "test first, then code", w: 164 },
  { id: "review", at: [408, 106], name: "Review: 2", note: "code review", w: 100 },
  { id: "improve", at: [88, 266], name: "Improve: 2", note: "retro, architecture", w: 148 },
  { id: "lead", at: [248, 266], name: "Lead: 1", note: "gives out all work", w: 144 },
  { id: "ship", at: [408, 266], name: "Ship: 2", note: "combine, write up", w: 136 },
];
const FLOOR: Origin = [420, 56];
const boxesNearLast = [
  ...WALLS.map(([x0, y0, x1, y1]) => ({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, h: 16, room: null as RoomId | null })),
  ...DESKS.map(([x, y, room]) => ({ x, y, w: 32, d: 22, h: 14, room: room as RoomId | null })),
].sort((a, b) => a.x + a.w / 2 + a.y + a.d / 2 - (b.x + b.w / 2 + b.y + b.d / 2));

/** The stops a ticket makes. Points between rooms go through the doors. */
const TRIP: { room: RoomId; say: string; path: [number, number][] }[] = [
  { room: "lead", say: "I hand a ticket to the lead. The lead gives out all the work.", path: [[248, 236]] },
  { room: "plan", say: "Planners question it, write the spec and split it into small tickets.", path: [[240, 163], [240, 84], [163, 84], [88, 84]] },
  { room: "build", say: "Builders write the test first, then the code.", path: [[163, 84], [244, 84]] },
  { room: "review", say: "A different agent reviews it, so nobody checks their own work.", path: [[323, 84], [404, 84]] },
  { room: "ship", say: "It leaves as a pull request. I approve every merge.", path: [[400, 163], [404, 236]] },
];

function TeamFloor() {
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const ticket = useRef<SVGGElement>(null);
  const at = useRef<[number, number]>(TRIP[0].path[0]);

  useEffect(() => {
    if (held) return;
    const id = setInterval(() => setStep((n) => (n + 1) % TRIP.length), 3600);
    return () => clearInterval(id);
  }, [held]);

  useEffect(() => {
    const legs = [at.current, ...TRIP[step].path];
    const long = legs.slice(1).map((p, i) => Math.hypot(p[0] - legs[i][0], p[1] - legs[i][1]));
    const total = long.reduce((a, b) => a + b, 0) || 1;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      let d = Math.min(1, (now - start) / 1300);
      d = d * d * (3 - 2 * d) * total;
      let i = 0;
      while (i < long.length - 1 && d > long[i]) d -= long[i++];
      const k = long[i] ? Math.min(1, d / long[i]) : 1;
      at.current = [legs[i][0] + (legs[i + 1][0] - legs[i][0]) * k, legs[i][1] + (legs[i + 1][1] - legs[i][1]) * k];
      const [x, y] = iso(FLOOR, at.current[0], at.current[1], 34);
      ticket.current?.setAttribute("transform", `translate(${x} ${y})`);
      if (now - start < 1300) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step]);

  const here = TRIP[step].room;
  const cell = (id: RoomId): [number, number, number, number] => {
    const [x, y] = ROOMS.find((r) => r.id === id)!.at;
    const x0 = x < 100 ? 6 : x < 300 ? 166 : 326, y0 = y < 200 ? 6 : 166;
    return [x0, y0, x0 + 154, y0 + 154];
  };
  const [x0, y0, x1, y1] = cell(here);
  return (
    <div className={s.sheet}>
      <div className={s.scroll}>
        <svg viewBox="70 16 860 462" className={s.svg} role="img" aria-label="The team's floor. Six rooms with one desk per agent: Plan 2, Build 3, Review 2, Improve 2, Lead 1 and Ship 2.">
          <Box o={FLOOR} x={0} y={0} w={486} d={326} h={6} z={-6} />
          <path d={face(FLOOR, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]])} fill="var(--d-accent)" opacity=".24" />
          {boxesNearLast.map((b) => <Box key={`${b.x}-${b.y}`} o={FLOOR} x={b.x} y={b.y} w={b.w} d={b.d} h={b.h} tone={b.room === here ? "accent" : "plain"} />)}
          {ROOMS.map((r) => {
            const [x, y] = iso(FLOOR, r.at[0], r.at[1] + 20);
            return <Slip key={r.id} x={x} y={y} name={r.name} note={r.note} w={r.w} hot={r.id === here} />;
          })}
          <g ref={ticket}>
            <path d="M 0 34 V 8" stroke="var(--d-accent)" strokeDasharray="2 3" />
            <rect x="-26" y="-13" width="52" height="22" rx="4" fill="var(--d-accent)" stroke="var(--d-bg)" />
            <text y="3" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1c1b19">ticket</text>
          </g>
        </svg>
      </div>
      <div className={s.steps} role="group" aria-label="Follow a ticket">
        {TRIP.map((t, i) => (
          <button key={t.room} type="button" aria-pressed={i === step} onClick={() => { setHeld(true); setStep(i); }}>{t.room}</button>
        ))}
        <p aria-live={held ? "polite" : "off"}>{TRIP[step].say}</p>
      </div>
    </div>
  );
}

// ---------- Pro-Link guide ----------

const HOLES = [
  { name: "Think: 3", note: "questions first", say: "Claude asks me questions until the idea is clear.", w: 128 },
  { name: "Tickets: 4", note: "write it down", say: "The plan becomes small tickets, each one a job.", w: 112 },
  { name: "Start and stop: 2", note: "pickup, handoff", say: "The ticket is the scorecard: any chat can pick it up where the last one stopped.", w: 176 },
  { name: "Build: 5", note: "one ticket", say: "Claude builds one ticket, test first.", w: 96 },
  { name: "Check: 3", note: "then merge", say: "A fresh checker reviews it, then I merge and the coach gets it.", w: 96 },
  { name: "Look after: 4", note: "weekly care", say: "Once a week, a round of upkeep.", w: 136 },
];
const BALLS = [3, 4, 2, 5, 3, 4];
// Hole centres. The top row plays left to right, the bottom row back again, as the paths show.
const SPOT: [number, number][] = [[410, 157], [590, 247], [770, 337], [590, 427], [410, 337], [230, 247]];
const GROUND: Origin = [410, 78];
const PATHS = ["M 524 171 L 560 189 L 472 233 L 490 242", "M 704 261 L 740 279 L 652 323 L 670 332", "M 870 348 L 900 363 L 730 448 L 700 433", "M 476 441 L 432 419 L 546 362 L 514 346", "M 296 351 L 252 329 L 366 272 L 334 256"];

function Hole({ i, hot }: { i: number; hot: boolean }) {
  const [x, y] = SPOT[i];
  const back = i > 2; // played right to left
  const arc = `M ${x - 90} ${y} Q ${x} ${y - 39} ${x + 90} ${y}`;
  const green = back ? x - 94 : x + 94;
  const n = BALLS[i];
  return (
    <g>
      <path d={arc} fill="none" stroke={hot ? "#f08a4b" : "#4c9a63"} strokeWidth="44" strokeLinecap="round" />
      <path d={arc} fill="none" stroke={hot ? "#f6a473" : "#55a56d"} strokeWidth="22" strokeLinecap="round" />
      <ellipse cx={green} cy={y + 2} rx="33.9" ry="17" fill="#86cf93" stroke="#0b1c13" strokeWidth=".6" />
      <ellipse cx={back ? x - 76 : x + 92} cy={y + (back ? 33 : 37)} rx="14" ry="7" fill="#ead9a8" stroke="#c7b27a" />
      {i % 3 === 1 && <ellipse cx={x + 16} cy={y + 5} rx="18.4" ry="9.2" fill="#5aa6bd" stroke="#3c8096" />}
      <Tree x={x} y={y - 61} r={13.5} />
      <Tree x={x + 30} y={y - 50} r={10.5} />
      {Array.from({ length: n }, (_, k) => {
        const t = (k - (n - 1) / 2) * 26;
        return <Ball key={k} x={x + t} y={y - 25.5 + (t / 90) ** 2 * 19.5} />;
      })}
      <Flag x={green} y={y + 2} n={i + 1} hot={hot} />
    </g>
  );
}

function SkillsCourse() {
  const [hole, setHole] = useState(0);
  const [held, setHeld] = useState(false);
  const ball = useRef<SVGGElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const from = useRef<[number, number]>([300, 150]);
  useEffect(() => {
    if (held) return;
    const id = setInterval(() => setHole((n) => (n + 1) % HOLES.length), 3400);
    return () => clearInterval(id);
  }, [held]);
  useEffect(() => {
    const [x, y] = SPOT[hole];
    const to: [number, number] = [hole > 2 ? x - 94 : x + 94, y - 4];
    const a = from.current;
    const lift = 90 + Math.hypot(to[0] - a[0], to[1] - a[1]) * 0.35;
    const c = [(a[0] + to[0]) / 2, Math.max(-20, Math.min(a[1], to[1]) - lift)];
    trail.current?.setAttribute("d", `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${to[0]} ${to[1]}`);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1200);
      const q = (k: 0 | 1) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * to[k];
      ball.current?.setAttribute("transform", `translate(${q(0)} ${q(1)})`);
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); from.current = to; };
  }, [hole]);
  return (
    <div className={`${s.sheet} ${s.course}`}>
      <div className={s.scroll}>
        <svg viewBox="20 0 960 560" className={s.svg} role="img" aria-label="The skills, hole by hole. Six golf holes with one ball per skill: Think 3, Tickets 4, Start and stop 2, Build 5, Check 3 and Look after 4.">
          <Box o={GROUND} x={0} y={0} w={540} d={360} h={18} z={-18} tone="green" />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={face(GROUND, [[i * 60, 0], [i * 60 + 30, 0], [i * 60 + 30, 360], [i * 60, 360]])} fill="#316f4a" />)}
          {PATHS.map((d) => (
            <g key={d} fill="none" strokeLinejoin="round"><path d={d} stroke="#d8ccab" strokeWidth="7" /><path d={d} stroke="#7a5c3e" strokeWidth="1.4" strokeDasharray="5 5" /></g>
          ))}
          {[0, 5, 1, 4, 2, 3].map((i) => <Hole key={i} i={i} hot={i === hole} />)}
          {HOLES.map((h, i) => <Slip key={h.name} x={SPOT[i][0]} y={SPOT[i][1] + 43} name={h.name} note={h.note} w={h.w} hot={i === hole} />)}
          <path ref={trail} fill="none" stroke="#fff" strokeWidth="2.4" strokeDasharray="2 8" strokeLinecap="round" opacity=".85" />
          <g ref={ball}><Ball x={0} y={0} r={8.5} /></g>
        </svg>
      </div>
      <div className={s.steps} role="group" aria-label="Play a hole">
        {HOLES.map((h, i) => (
          <button key={h.name} type="button" aria-pressed={i === hole} aria-label={`Hole ${i + 1}, ${h.name.split(":")[0]}`} onClick={() => { setHeld(true); setHole(i); }}>{i + 1}</button>
        ))}
        <p aria-live={held ? "polite" : "off"}>{HOLES[hole].say}</p>
      </div>
    </div>
  );
}

const PROLINK_LAYERS: Layer[] = [
  {
    id: "home", name: "Home", note: "the land: shared rules", tone: "soil",
    decor: (o) => [[40, 160, 9], [80, 150, 6], [60, 100, 11], [110, 170, 7], [150, 120, 9], [120, 60, 6], [170, 60, 10], [90, 40, 5], [40, 60, 6]].map(([x, y, r]) => { const [cx, cy] = iso(o, x, y); return <ellipse key={`${x}${y}`} cx={cx} cy={cy} rx={r * 1.41} ry={r * 0.7} fill="#a58a68" stroke="#5d452e" />; }),
  },
  {
    id: "pages", name: "The project's pages", note: "the yardage book: rules, map", tone: "cream",
    decor: (o) => {
      const p = (x: number, y: number) => iso(o, x, y).join(" ");
      return (<><path d={`M ${p(24, 176)} C ${p(60, 90)} ${p(110, 120)} ${p(120, 80)} S ${p(150, 20)} ${p(184, 36)}`} fill="none" stroke="#4c9a63" strokeWidth="26" strokeLinecap="round" />
        <ellipse cx={iso(o, 184, 36)[0]} cy={iso(o, 184, 36)[1]} rx="20" ry="10" fill="#86cf93" /><ellipse cx={iso(o, 150, 130)[0]} cy={iso(o, 150, 130)[1]} rx="18" ry="9" fill="#5aa6bd" /><ellipse cx={iso(o, 60, 60)[0]} cy={iso(o, 60, 60)[1]} rx="14" ry="7" fill="#ead9a8" /></>);
    },
  },
  {
    id: "skills", name: "Skills", note: "the clubs: one per job",
    decor: (o) => Array.from({ length: 12 }, (_, i) => {
      const y = 22 + i * 14.5, [ax, ay] = iso(o, 24, y), [gx, gy] = iso(o, 80, y), [bx, by] = iso(o, 178 - (i % 3) * 10, y);
      return <g key={i}><path d={`M ${ax} ${ay} L ${bx} ${by}`} stroke="#d9dfda" strokeWidth="2" /><path d={`M ${ax} ${ay} L ${gx} ${gy}`} stroke="#0b1c13" strokeWidth="4" strokeLinecap="round" /><path d={`M ${bx - 3} ${by - 3} l 11 3 l -6 8 l -9 -5 Z`} fill={i < 6 ? "#ffab73" : "#eef2ee"} stroke="#0b1c13" strokeWidth=".8" /></g>;
    }),
  },
  {
    id: "ticket", name: "The ticket", note: "the scorecard: what's next", tone: "cream", hot: true,
    decor: (o) => (<><path d={face(o, [[14, 14], [194, 14], [194, 46], [14, 46]])} fill="#f08a4b" />{[46, 82, 118, 154, 190].map((y) => <path key={y} d={face(o, [[14, y], [194, y]])} stroke="#b9af97" strokeWidth="1.4" />)}{[14, 50, 86, 122, 158, 194].map((x) => <path key={x} d={face(o, [[x, 46], [x, 190]])} stroke="#b9af97" strokeWidth="1.4" />)}
      {[[32, 64], [68, 64], [104, 64], [32, 100], [68, 100], [140, 64], [32, 136]].map(([x, y], i) => { const [cx, cy] = iso(o, x, y); return <ellipse key={i} cx={cx} cy={cy} rx="9.9" ry="5" fill={i % 3 ? "#55705f" : "#c4622a"} />; })}</>),
  },
  {
    id: "chat", name: "The chat", note: "today's round: over any time", tone: "green",
    decor: (o) => { const [x, y] = iso(o, 104, 104); return (<><ellipse cx={x} cy={y} rx="96" ry="48" fill="#4c9a63" /><ellipse cx={x} cy={y} rx="79" ry="39.6" fill="#86cf93" /><Flag x={x + 20} y={y} h={84} hot /><Ball x={x - 38} y={y - 2} r={8} /></>); },
  },
];

// ---------- Human In Tech ----------

// A lead's way through HITM Agent, station by station along one belt.
const LINE: Origin = [150, 90];
const STATIONS: { name: string; note: string; say: string; w: number }[] = [
  { name: "Import", note: "new leads", say: "Construction leads come in.", w: 96 },
  { name: "Score", note: "owner's rules", say: "Each project gets a score, from rules the owner can adjust.", w: 112 },
  { name: "Draft", note: "from templates", say: "The agent drafts an email from a template.", w: 120 },
  { name: "Approve", note: "the owner ticks", say: "The owner reads the drafts and ticks the ones to send.", w: 128 },
  { name: "Send", note: "daily limit", say: "Only the ticked emails go out, under a daily limit.", w: 100 },
];
const stop = (i: number) => 60 + i * 130;

function OutreachLine() {
  const [on, setOn] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held) return;
    const id = setInterval(() => setOn((n) => (n + 1) % STATIONS.length), 3000);
    return () => clearInterval(id);
  }, [held]);
  const [lx, ly] = iso(LINE, stop(on), 70, 26);
  const letter = on > 1; // a lead is a card until it's drafted
  return (
    <div className={s.sheet}>
      <div className={s.scroll}>
        <svg viewBox="-10 20 900 540" className={s.svg} role="img" aria-label="HITM Agent as a line of five stations: import, score, draft, approve and send. The owner approves before anything is sent.">
          <Box o={LINE} x={0} y={0} w={640} d={140} h={8} z={-8} />
          <Box o={LINE} x={10} y={48} w={620} d={44} h={12} />
          {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${pts(LINE, [[25 + i * 31, 48, 12], [25 + i * 31, 92, 12]])}`} stroke="var(--d-line)" opacity=".35" />)}
          {STATIONS.map((st, i) => {
            const x = stop(i), hot = i === on;
            return (
              <g key={st.name}>
                <Box o={LINE} x={x - 26} y={8} w={52} d={30} h={i === 3 ? 34 : 62} tone={hot ? "accent" : i === 3 ? "mint" : "plain"} />
                {i === 1 && [0, 1, 2].map((k) => <Box key={k} o={LINE} x={x - 20 + k * 15} y={14} w={9} d={16} h={8 + k * 9} z={62} tone="mint" />)}
                {i === 0 && <Box o={LINE} x={x - 18} y={14} w={36} d={18} h={10} z={62} />}
                {i === 2 && <path d={face(LINE, [[x - 18, 38, 52], [x + 18, 38, 52], [x + 18, 38, 24], [x - 18, 38, 24]])} fill="var(--d-bg)" stroke="var(--d-line)" />}
                {i === 3 && <path d={`M ${pts(LINE, [[x - 12, 22, 35], [x - 3, 31, 35], [x + 14, 12, 35]])}`} fill="none" stroke="#1c1b19" strokeWidth="5" strokeLinejoin="round" />}
                {i === 4 && <Box o={LINE} x={x - 8} y={16} w={16} d={14} h={30} z={62} />}
              </g>
            );
          })}
          <g className={s.lead} style={{ transform: `translate(${lx}px, ${ly}px)` }}>
            <rect x="-24" y="-16" width="48" height="32" rx="3" fill={on > 3 ? "var(--d-mint)" : "var(--d-accent)"} stroke="var(--d-bg)" strokeWidth="1.5" />
            <path d={letter ? "M -24 -15 L 0 5 L 24 -15" : "M -15 -5 H 15 M -15 4 H 6"} fill="none" stroke="#1c1b19" strokeWidth="2" />
          </g>
          {STATIONS.map((st, i) => { const [x, y] = iso(LINE, stop(i), 140); return <Slip key={st.name} x={x - 20} y={y + 44} name={st.name} note={st.note} w={st.w} hot={i === on} />; })}
        </svg>
      </div>
      <div className={s.steps} role="group" aria-label="Follow a lead">
        {STATIONS.map((st, i) => <button key={st.name} type="button" aria-pressed={i === on} onClick={() => { setHeld(true); setOn(i); }}>{st.name}</button>)}
        <p aria-live={held ? "polite" : "off"}>{STATIONS[on].say}</p>
      </div>
    </div>
  );
}

const TECH_LAYERS: Layer[] = [
  { id: "business", name: "The business", note: "my family's company", decor: (o) => [[24, 24, 72, 160], [112, 24, 72, 72], [112, 112, 72, 72]].map(([x, y, w, d]) => shade(o, x, y, w, d)) },
  {
    id: "site", name: "The website", note: "live: I built it, I run it",
    decor: (o) => (<><path d={face(o, [[20, 20], [188, 20], [188, 188], [20, 188]])} fill="var(--d-side)" stroke="var(--d-line)" /><path d={face(o, [[20, 20], [188, 20], [188, 44], [20, 44]])} fill="var(--d-mint)" stroke="var(--d-line)" />{[[32, 60, 144, 48], [32, 124, 40, 48], [84, 124, 40, 48], [136, 124, 40, 48]].map(([x, y, w, d]) => shade(o, x, y, w, d, 0.22))}</>),
  },
  { id: "agent", name: "HITM Agent", note: "outreach: in use", decor: (o) => (<><Box o={o} x={20} y={88} w={168} d={32} h={8} />{[0, 1, 2, 3].map((i) => <Box key={i} o={o} x={24 + i * 42} y={44} w={30} d={30} h={26} tone={i === 3 ? "mint" : "plain"} />)}</>) },
  { id: "next", name: "AI drafting", note: "planned, not built yet", decor: (o) => <path d={face(o, [[24, 24], [184, 24], [184, 184], [24, 184]])} fill="none" stroke="var(--d-ink)" strokeDasharray="5 5" opacity=".7" /> },
  { id: "me", name: "Me", note: "I run the department", hot: true, decor: (o) => (<><Box o={o} x={64} y={64} w={80} d={80} h={22} tone="accent" /><Box o={o} x={86} y={86} w={36} d={36} h={26} z={22} tone="accent" /></>) },
];

// ---------- Home ----------

// Far corner of the floor is the origin. Projects sit on the far edges, the two computers on the near ones,
// and every wire runs straight along a grid line into the hub.
const YARD: Origin = [480, 60];
const PROJECTS: { name: string; at: [number, number]; w: number; dy: number }[] = [
  { name: "Portfolio", at: [44, 190], w: 88, dy: -48 },
  { name: "Pro-Link AI", at: [190, 44], w: 100, dy: -48 },
  { name: "Human In Tech", at: [44, 320], w: 124, dy: 42 },
  { name: "Builder's Helm", at: [320, 44], w: 124, dy: 42 },
];
type HubStep = "kit" | "guards" | "handoff" | "factory" | "business";
const HUB: { id: HubStep; label: string; say: string }[] = [
  { id: "kit", label: "Core kit", say: "All four projects turn on the core kit: the guards, plus handoff and pickup." },
  { id: "guards", label: "Guards", say: "An agent can't push to main, merge or change an approval label without me. If a guard fails, the action is blocked." },
  { id: "handoff", label: "Handoff", say: "I say handoff on one computer and pickup on the other. The ticket carries the work." },
  { id: "factory", label: "Factory", say: "This plugin connects a chat to Software Factory, the first version of my AI Build Factory." },
  { id: "business", label: "Business", say: "Twelve business and growth skills. They stay off in code projects." },
];
const ROUTE = `M ${iso(YARD, 220, 448).join(" ")} L ${iso(YARD, 448, 448).join(" ")} L ${iso(YARD, 448, 220).join(" ")}`;

function HomeHub() {
  const [step, setStep] = useState<HubStep>("kit");
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held) return;
    const id = setInterval(() => setStep((now) => HUB[(HUB.findIndex((h) => h.id === now) + 1) % HUB.length].id), 4200);
    return () => clearInterval(id);
  }, [held]);
  const wired = step === "kit" || step === "guards";
  const core = wired || step === "handoff";
  const wire = (x0: number, y0: number, x1: number, y1: number, hot: boolean) => (
    <path key={`${x0}-${y0}`} d={face(YARD, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]])} fill={hot ? "var(--d-accent)" : "var(--d-ink)"} opacity={hot ? 1 : 0.25} />
  );
  const slip = (x: number, y: number, dy: number, name: string, w: number, hot = false) => {
    const [sx, sy] = iso(YARD, x, y);
    return <Slip key={name} x={sx} y={sy + dy} name={name} w={w} hot={hot} />;
  };
  return (
    <div className={s.sheet}>
      <div className={s.scroll}>
        <svg viewBox="0 44 960 520" className={s.svg} role="img" aria-label="My Home repo as a hub with three plugins: the core kit, Factory and Business. Four projects plug into the core kit: the portfolio, Pro-Link AI, the Human In Tech website and Builder's Helm. A ticket travels between my two computers.">
          <Box o={YARD} x={0} y={0} w={480} d={480} h={8} z={-8} />
          {PROJECTS.map(({ at: [x, y] }) => (x < y ? wire(x, y - 4, 152, y + 4, wired) : wire(x - 4, y, x + 4, 152, wired)))}
          {wire(216, 348, 224, 398, step === "handoff")}
          {wire(348, 204, 394, 212, step === "handoff")}
          <path d={ROUTE} fill="none" stroke={step === "handoff" ? "var(--d-accent)" : "var(--d-ink)"} strokeWidth="2.4" strokeDasharray="3 8" strokeLinecap="round" opacity={step === "handoff" ? 1 : 0.4} />
          {PROJECTS.map(({ name, at: [x, y] }) => <Box key={name} o={YARD} x={x - 28} y={y - 28} w={56} d={56} h={26} tone={wired ? "mint" : "plain"} />)}
          {step === "guards" && <path d={face(YARD, [[136, 136], [364, 136], [364, 364], [136, 364]])} fill="var(--d-accent)" opacity=".3" />}
          <Box o={YARD} x={150} y={150} w={200} d={200} h={14} />
          <Box o={YARD} x={164} y={164} w={172} d={72} h={36} z={14} tone={core ? "accent" : "plain"} />
          <Box o={YARD} x={164} y={252} w={80} d={84} h={18} z={14} tone={step === "factory" ? "accent" : "plain"} />
          <Box o={YARD} x={256} y={252} w={80} d={84} h={18} z={14} tone={step === "business" ? "accent" : "plain"} />
          {/* A laptop on the left, a desktop on the right. */}
          <Box o={YARD} x={184} y={396} w={72} d={6} h={46} />
          <Box o={YARD} x={184} y={402} w={72} d={44} h={5} />
          <Box o={YARD} x={392} y={176} w={26} d={44} h={58} />
          <Box o={YARD} x={424} y={214} w={14} d={8} h={14} />
          <Box o={YARD} x={396} y={222} w={72} d={6} h={48} z={14} />
          {PROJECTS.map(({ name, at: [x, y], w, dy }) => slip(x, y, dy, name, w, wired))}
          {slip(250, 200, -40, "Core kit", 84, core)}
          {slip(204, 294, -22, "Factory", 72, step === "factory")}
          {slip(296, 294, -22, "Business", 78, step === "business")}
          {slip(220, 424, 50, "Laptop", 70, step === "handoff")}
          {slip(424, 220, 50, "Desktop", 78, step === "handoff")}
          {step === "handoff" && (
            <g>
              <animateMotion dur="3.6s" repeatCount="indefinite" path={ROUTE} calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".4 0 .3 1" />
              <rect x="-26" y="-24" width="52" height="22" rx="4" fill="var(--d-accent)" stroke="var(--d-bg)" />
              <text y="-8" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1c1b19">ticket</text>
            </g>
          )}
        </svg>
      </div>
      <div className={s.steps} role="group" aria-label="What the hub does">
        {HUB.map((h) => (
          <button key={h.id} type="button" aria-pressed={h.id === step} onClick={() => { setHeld(true); setStep(h.id); }}>{h.label}</button>
        ))}
        <p aria-live={held ? "polite" : "off"}>{HUB.find((h) => h.id === step)!.say}</p>
      </div>
    </div>
  );
}

export function HomeDrawing() {
  return (
    <div className={`${s.pair} ${s.solo}`}>
      <figure className={s.figure}>
        <HomeHub />
        <figcaption><b>The hub.</b> One setup for four projects and two computers.</figcaption>
      </figure>
    </div>
  );
}

export function HumanInTechDrawings() {
  return (
    <div className={s.pair}>
      <figure className={s.figure}>
        <OutreachLine />
        <figcaption><b>The outreach line.</b> How HITM Agent takes a lead to a sent email. Nothing goes out without the owner.</figcaption>
      </figure>
      <figure className={s.figure}>
        <PulledApart layers={TECH_LAYERS} title="Human In Tech's technology department, pulled apart" desc="From the bottom up: the business, the live website, HITM Agent, AI drafting which is planned, and me running it all." />
        <figcaption><b>The technology department.</b> Every layer above the business is mine to build and run.</figcaption>
      </figure>
    </div>
  );
}

export function FactoryDrawings() {
  return (
    <div className={s.pair}>
      <figure className={s.figure}>
        <TeamFloor />
        <figcaption><b>The team&apos;s floor.</b> One desk per agent. Follow a ticket through the rooms.</figcaption>
      </figure>
      <figure className={s.figure}>
        <PulledApart layers={FACTORY_LAYERS} title="The layers of the AI Build Factory, pulled apart" desc="From the bottom up: my rules, the machine, the sealed sandbox, the 12-agent team, and the tickets I approve." />
        <figcaption><b>The layers, pulled apart.</b> Each one rests on the one below it.</figcaption>
      </figure>
    </div>
  );
}

export function ProLinkDrawings() {
  return (
    <div className={s.pair}>
      <figure className={s.figure}>
        <SkillsCourse />
        <figcaption><b>The course.</b> How I build Pro-Link AI with Claude. Each ball is one skill.</figcaption>
      </figure>
      <figure className={s.figure}>
        <div className={s.course}><PulledApart layers={PROLINK_LAYERS} title="What a Pro-Link chat stands on" desc="From the bottom up: my rules, the project's pages, the skills, the ticket, and today's chat on top." /></div>
        <figcaption><b>What a chat stands on.</b> The chat is the only layer I throw away.</figcaption>
      </figure>
    </div>
  );
}
