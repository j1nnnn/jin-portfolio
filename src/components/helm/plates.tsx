// PROTOTYPE: each project as a small model on a drafting plate, in the same hand as Jin's drawings.
import type { ProjectId } from "@/content/projects";
import { Ball, Box, face, Flag, iso, pts, Tree, type Origin } from "./iso";

const O: Origin = [200, 58];
const Base = ({ tone }: { tone?: "green" }) => <Box o={O} x={0} y={0} w={170} d={170} h={10} z={-10} tone={tone ?? "plain"} />;

function Helm() {
  const [cx, cy] = iso(O, 92, 92, 78);
  const at = (a: number, r: number): [number, number] => [cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r - Math.cos(a) * r * 0.34];
  const ringPath = (r: number) => Array.from({ length: 33 }, (_, i) => at((i / 32) * Math.PI * 2, r)).map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (<>
    <Base />
    {[[16, 16], [16, 60], [16, 104], [60, 16], [104, 16], [132, 40], [40, 132]].map(([x, y], i) => <Box key={i} o={O} x={x} y={y} w={24} d={24} h={[26, 12, 34, 16, 28, 10, 14][i]} tone={i === 2 ? "mint" : "plain"} />)}
    <path d={face(O, [[28, 40], [32, 40], [32, 116], [28, 116]])} fill="var(--d-accent)" />
    <Box o={O} x={70} y={70} w={44} d={44} h={8} />
    <Box o={O} x={84} y={84} w={16} d={16} h={54} z={8} />
    <g fill="none" strokeLinecap="round">
      <path d={ringPath(40)} stroke="var(--d-line)" strokeWidth="11" /><path d={ringPath(40)} stroke="var(--d-side)" strokeWidth="8.5" />
      {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.39, p = at(a, 8), q = at(a, 40), g = at(a, 49), h = at(a, 60); return <g key={i}><path d={`M ${p} L ${q}`} stroke="var(--d-line)" strokeWidth="6" /><path d={`M ${p} L ${q}`} stroke={i === 6 ? "var(--d-accent)" : "var(--d-top)"} strokeWidth="3.6" /><path d={`M ${g} L ${h}`} stroke="var(--d-line)" strokeWidth="11" /><path d={`M ${g} L ${h}`} stroke={i === 6 ? "var(--d-accent)" : "var(--d-top)"} strokeWidth="8" /></g>; })}
    </g>
    <ellipse cx={cx} cy={cy} rx="11" ry="13" fill="var(--d-accent)" stroke="var(--d-line)" />
  </>);
}

const Factory = () => (<>
  <Base />
  {Array.from({ length: 12 }, (_, i) => <Box key={i} o={O} x={16 + (i % 4) * 37} y={20 + Math.floor(i / 4) * 48} w={24} d={26} h={20} tone={i === 5 ? "accent" : "plain"} />)}
</>);

/** Home: one hub with three plugins; the projects around it all plug into the same one. */
const HomeRepo = () => (<>
  <Base />
  {[[30, 62], [30, 118]].map(([x, y]) => <path key={y} d={face(O, [[x, y - 3], [62, y - 3], [62, y + 3], [x, y + 3]])} fill="var(--d-accent)" />)}
  {[[62, 30], [118, 30]].map(([x, y]) => <path key={x} d={face(O, [[x - 3, y], [x + 3, y], [x + 3, 62], [x - 3, 62]])} fill="var(--d-accent)" />)}
  {[[50, 10], [106, 10], [10, 50], [10, 106]].map(([x, y]) => <Box key={`${x}-${y}`} o={O} x={x} y={y} w={24} d={24} h={22} tone="mint" />)}
  <Box o={O} x={58} y={58} w={98} d={98} h={14} />
  <Box o={O} x={66} y={66} w={82} d={34} h={40} z={14} tone="accent" />
  <Box o={O} x={66} y={110} w={36} d={36} h={18} z={14} />
  <Box o={O} x={112} y={110} w={36} d={36} h={18} z={14} />
</>);

const ProLink = () => {
  const [gx, gy] = iso(O, 126, 50);
  return (<>
    <Base tone="green" />
    {[0, 1, 2].map((i) => <path key={i} d={face(O, [[i * 57, 0], [i * 57 + 28, 0], [i * 57 + 28, 170], [i * 57, 170]])} fill="#316f4a" />)}
    <path d={`M ${iso(O, 40, 140)} Q ${iso(O, 60, 70)} ${iso(O, 120, 54)}`} fill="none" stroke="#4c9a63" strokeWidth="34" strokeLinecap="round" />
    <ellipse cx={gx} cy={gy} rx="36" ry="18" fill="#86cf93" stroke="#55a56d" />
    <ellipse cx={iso(O, 130, 120)[0]} cy={iso(O, 130, 120)[1]} rx="24" ry="12" fill="#5aa6bd" stroke="#3c8096" />
    <Tree x={iso(O, 24, 30)[0]} y={iso(O, 24, 30)[1]} /><Tree x={iso(O, 50, 20)[0]} y={iso(O, 50, 20)[1]} r={11} /><Tree x={iso(O, 26, 74)[0]} y={iso(O, 26, 74)[1]} r={12} />
    <Flag x={gx + 6} y={gy} hot h={62} />
    <path d={`M ${iso(O, 40, 140, 4)} Q ${gx - 70} ${gy - 130} ${gx - 12} ${gy - 4}`} fill="none" stroke="#fff" strokeWidth="2.2" strokeDasharray="2 7" strokeLinecap="round" />
    <Ball x={gx - 12} y={gy - 5} r={6.5} />
  </>);
};

const Hitm = () => {
  const hook = iso(O, 60, 122, 58);
  return (<>
    <Base />
    {[0, 1, 2].map((f) => <Box key={f} o={O} x={30} y={24} w={72} d={62} h={18} z={f * 22} tone={f === 2 ? "accent" : "plain"} />)}
    {[[38, 80], [64, 80], [90, 80]].map(([x, y]) => <Box key={x} o={O} x={x} y={y} w={4} d={4} h={22} z={62} />)}
    <Box o={O} x={120} y={110} w={14} d={14} h={132} />
    <Box o={O} x={30} y={113} w={128} d={8} h={8} z={132} />
    <path d={`M ${iso(O, 60, 118, 132)} L ${hook}`} stroke="var(--d-line)" />
    <g transform={`translate(${hook[0]} ${hook[1] + 10})`}><rect x="-21" y="-13" width="42" height="27" rx="2" fill="var(--d-mint)" stroke="var(--d-line)" /><path d="M -21 -13 L 0 4 L 21 -13" fill="none" stroke="var(--d-line)" /></g>
  </>);
};

const Defense = () => {
  const ship = (x: number, y: number, k: number, hot: boolean) => {
    const [cx, cy] = iso(O, x, y, 8);
    return (<g key={`${x}`} transform={`translate(${cx} ${cy}) scale(${k})`} strokeLinejoin="round">
      <ellipse cx="0" cy="12" rx="62" ry="24" fill="none" stroke={hot ? "var(--d-accent)" : "var(--d-mint)"} strokeDasharray="4 5" />
      <path d="M -46 -2 L 44 -8 L 34 18 L -30 22 Z" fill="var(--d-side)" stroke="var(--d-line)" />
      <path d="M -40 -2 Q -34 -40 0 -42 Q 36 -40 40 -7 Z" fill={hot ? "var(--d-accent)" : "var(--d-top)"} stroke="var(--d-line)" />
      <path d="M -27 -27 L -10 -20 L 10 -22 L 28 -27 M -10 -20 L -14 -3 M 10 -22 L 14 -6 M -4 -42 L -10 -20 M 6 -42 L 10 -22" fill="none" stroke="var(--d-line)" opacity=".8" />
      <path d="M 44 -8 Q 62 -14 60 -30 Q 72 -24 66 -10 Q 58 4 42 4 Z" fill="var(--d-top)" stroke="var(--d-line)" />
    </g>);
  };
  return (<>
    <Base />
    <path d={face(O, [[8, 8], [162, 8], [162, 162], [8, 162]])} fill="var(--d-dark)" />
    {[30, 62, 94, 126, 150].map((y) => <path key={y} d={`M ${pts(O, [[14, y], [156, y]])}`} stroke="var(--d-line)" opacity=".2" strokeDasharray="14 10" />)}
    {ship(36, 40, 0.5, false)}{ship(130, 30, 0.44, false)}{ship(34, 134, 0.46, false)}{ship(96, 96, 0.95, true)}
  </>);
};

const Fantasy = () => {
  const [rx, ry] = iso(O, 50, 85, 74);
  return (<>
    <Base />
    <path d={face(O, [[12, 12], [158, 12], [158, 158], [12, 158]])} fill="none" stroke="var(--d-line)" opacity=".6" />
    <path d={face(O, [[12, 58], [84, 58], [84, 112], [12, 112]])} fill="var(--d-accent)" opacity=".45" stroke="var(--d-line)" />
    <path d={`M ${iso(O, 12, 30)} Q ${iso(O, 190, 85)} ${iso(O, 12, 140)}`} fill="none" stroke="var(--d-line)" opacity=".7" />
    <Box o={O} x={16} y={80} w={10} d={10} h={72} />
    <Box o={O} x={26} y={52} w={5} d={66} h={46} z={62} />
    <ellipse cx={rx} cy={ry} rx="20" ry="9" fill="none" stroke="var(--d-accent)" strokeWidth="4" />
    <path d={`M ${rx - 18} ${ry + 3} l 8 26 h 20 l 8 -26 M ${rx - 8} ${ry + 8} l 12 20 M ${rx + 8} ${ry + 8} l -12 20`} fill="none" stroke="var(--d-line)" opacity=".7" />
    {[30, 52, 22, 64].map((h, i) => <Box key={i} o={O} x={132} y={28 + i * 28} w={16} d={18} h={h} tone={i === 3 ? "mint" : "plain"} />)}
  </>);
};

const Citi = () => {
  const hex = (x: number, y: number, h: number, hot: boolean) => {
    const R = 15, p = Array.from({ length: 6 }, (_, i): [number, number] => [x + Math.cos((i * Math.PI) / 3) * R, y + Math.sin((i * Math.PI) / 3) * R]);
    const order = [5, 0, 1, 2]; // the sides that face the viewer
    return (<g key={`${x}-${y}`} stroke="var(--d-line)" strokeLinejoin="round">
      {order.slice(1).map((i) => { const a = p[i], b = p[(i + 1) % 6]; return <path key={i} d={face(O, [[...a, h], [...b, h], [...b, 0], [...a, 0]])} fill={hot ? "var(--d-accent-side)" : i === 0 ? "var(--d-dark)" : "var(--d-side)"} />; })}
      <path d={face(O, p.map(([a, b]): [number, number, number] => [a, b, h]))} fill={hot ? "var(--d-accent)" : "var(--d-top)"} />
    </g>);
  };
  const cells = Array.from({ length: 30 }, (_, i) => ({ c: i % 6, r: Math.floor(i / 6) })).map(({ c, r }) => ({ x: 24 + c * 24.5, y: 24 + r * 28.3 + (c % 2) * 14, h: 6 + Math.round(52 * Math.exp(-(((c - 2.6) ** 2) + (r - 2) ** 2) / 3.2)) + ((c * 7 + r * 3) % 9) }));
  return (<><Base />{cells.sort((a, b) => a.x + a.y - b.x - b.y).map((k) => hex(k.x, k.y, k.h, k.h > 46))}</>);
};

const MODELS: Partial<Record<ProjectId, () => React.ReactNode>> = { factory: Factory, jepa: Helm, home: HomeRepo, prolink: ProLink, hitagent: Hitm, sweep: Defense, fantasy: Fantasy, citibike: Citi };

export function ProjectPlate({ id, className }: { id: ProjectId; className?: string }) {
  const Model = MODELS[id];
  return Model ? <svg viewBox="14 -36 372 280" className={className} aria-hidden="true"><Model /></svg> : null;
}
