/**
 * Original geometric cover art, one per course (never copy another publisher's covers or marks).
 * Beginners: a growing queue. AI Words: a type specimen. Small Business: a paid quote.
 * Stay Safe: nested shields. Periodic Table: an element grid (our own drawing).
 * Short courses: a checked document, a small growing idea and a message catalogue.
 */
interface Props {
  courseId: string;
  /** Rendered width in px; height follows the 3:4 book ratio. */
  width?: number;
  className?: string;
}

const W = 300;
const H = 400;

function Beginner() {
  const heights = [70, 100, 130, 165, 205, 250];
  return (
    <>
      <rect width={W} height={H} fill="var(--beginner-bg)" />
      {heights.map((h, i) => (
        <g key={i}>
          <rect x={22 + i * 44} y={330 - h} width={34} height={h} rx={17} fill={i === 5 ? 'var(--cover-red)' : 'var(--beginner-ink)'} />
          <circle cx={39 + i * 44} cy={330 - h - 24} r={15} fill={i === 5 ? 'var(--cover-red)' : 'var(--beginner-ink)'} />
        </g>
      ))}
      <rect x={18} y={344} width={264} height={8} rx={4} fill="var(--beginner-ink)" />
      {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((c) => <circle key={`${r}-${c}`} cx={36 + c * 22} cy={36 + r * 22} r={5} fill="var(--beginner-ink)" opacity={r + c < 5 ? 1 : 0} />))}
    </>
  );
}

function Words() {
  return (
    <>
      <rect width={W} height={H} fill="var(--words-bg)" />
      <text x={22} y={250} fontFamily="Newsreader, Georgia, serif" fontWeight={600} fontSize={220} fill="var(--words-ink)">
        Aa
      </text>
      {[290, 310, 330, 350].map((y, i) => (
        <rect key={y} x={24} y={y} width={[250, 210, 236, 150][i]} height={6} rx={3} fill="var(--words-ink)" opacity={i === 0 ? 1 : 0.55} />
      ))}
      <line x1={24} y1={40} x2={276} y2={40} stroke="var(--words-ink)" strokeWidth={2} />
      <line x1={24} y1={48} x2={276} y2={48} stroke="var(--words-ink)" strokeWidth={2} opacity={0.4} />
      <circle cx={262} cy={86} r={14} fill="var(--cover-red)" />
    </>
  );
}

function Business() {
  return (
    <>
      <rect width={W} height={H} fill="var(--business-bg)" />
      <rect x={48} y={44} width={190} height={286} rx={14} fill="#fbf8f3" />
      <rect x={68} y={70} width={90} height={12} rx={6} fill="var(--business-ink)" />
      {[110, 134, 158, 182].map((y, i) => (
        <g key={y}>
          <rect x={68} y={y} width={[110, 90, 120, 80][i]} height={7} rx={3.5} fill="var(--business-ink)" opacity={0.45} />
          <rect x={192} y={y} width={26} height={7} rx={3.5} fill="var(--business-ink)" opacity={0.45} />
        </g>
      ))}
      <line x1={68} y1={214} x2={218} y2={214} stroke="var(--business-ink)" strokeWidth={3} />
      <rect x={160} y={228} width={58} height={12} rx={6} fill="var(--business-ink)" />
      <circle cx={222} cy={300} r={54} fill="none" stroke="var(--cover-blue)" strokeWidth={8} />
      <path d="M196 300 l18 18 l34 -38" fill="none" stroke="var(--cover-blue)" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Safe() {
  const shield = (s: number) => {
    const cx = 150;
    const top = 200 - 150 * s;
    const w = 110 * s;
    const h = 300 * s;
    return `M${cx} ${top} L${cx + w} ${top + 40 * s} L${cx + w} ${top + h * 0.45} Q${cx + w} ${top + h * 0.85} ${cx} ${top + h} Q${cx - w} ${top + h * 0.85} ${cx - w} ${top + h * 0.45} L${cx - w} ${top + 40 * s} Z`;
  };
  return (
    <>
      <rect width={W} height={H} fill="var(--safe-bg)" />
      {[1, 0.78, 0.56].map((s, i) => (
        <path key={s} d={shield(s)} fill={i === 2 ? 'var(--cover-rose)' : 'none'} stroke={i === 2 ? 'none' : 'var(--safe-ink)'} strokeWidth={8} opacity={i === 1 ? 0.7 : 1} />
      ))}
      <circle cx={150} cy={205} r={14} fill="var(--safe-bg)" />
    </>
  );
}

function Table() {
  const cells = ['Pr', 'Em', 'Lg', 'Fc', 'Rg', 'Gr', 'Ag', 'Ft', 'Sm'];
  return (
    <>
      <rect width={W} height={H} fill="var(--table-bg)" />
      {cells.map((s, i) => {
        const x = 30 + (i % 3) * 84;
        const y = 70 + Math.floor(i / 3) * 84;
        const filled = i === 0 || i === 4 || i === 8;
        return (
          <g key={s}>
            <rect x={x} y={y} width={72} height={72} rx={10} fill={filled ? 'var(--table-ink)' : 'none'} stroke="var(--table-ink)" strokeWidth={4} />
            <text x={x + 36} y={y + 47} textAnchor="middle" fontFamily="Newsreader, Georgia, serif" fontWeight={600} fontSize={30} fill={filled ? 'var(--table-bg)' : 'var(--table-ink)'}>
              {s}
            </text>
          </g>
        );
      })}
      <line x1={30} y1={340} x2={270} y2={340} stroke="var(--cover-blue)" strokeWidth={4} />
      <line x1={30} y1={352} x2={200} y2={352} stroke="var(--cover-blue)" strokeWidth={4} />
    </>
  );
}

function Generic() {
  return (
    <>
      <rect width={W} height={H} fill="#f2e9da" />
      <circle cx={150} cy={184} r={84} fill="none" stroke="#273f38" strokeWidth={9} />
      <path d="M98 310 h104 M113 331 h74" stroke="#273f38" strokeWidth={8} strokeLinecap="round" />
      <path d="M150 131 v106 M97 184 h106" stroke="#273f38" strokeWidth={8} strokeLinecap="round" />
    </>
  );
}

function Work() {
  return (
    <>
      <rect width={W} height={H} fill="#c5d8e8" />
      <rect x={54} y={52} width={192} height={270} rx={14} fill="#f8faf9" stroke="#142c3b" strokeWidth={6} />
      {[108, 145, 182, 219].map((y) => <rect key={y} x={80} y={y} width={110} height={7} rx={3.5} fill="#142c3b" />)}
      <circle cx={212} cy={296} r={52} fill="#142c3b" />
      <path d="M185 296 l18 18 l36 -40" fill="none" stroke="#c5d8e8" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function SideHustle() {
  return (
    <>
      <rect width={W} height={H} fill="#f3d396" />
      <circle cx={150} cy={158} r={74} fill="none" stroke="#3b2810" strokeWidth={8} />
      <path d="M150 211 v86 M150 257 C115 257 97 238 90 215 C123 214 144 227 150 250 M150 275 C183 275 205 257 212 231 C178 230 157 245 150 269" fill="none" stroke="#3b2810" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M106 320 H194" stroke="#3b2810" strokeWidth={8} strokeLinecap="round" />
    </>
  );
}

function WhatsAppBusiness() {
  return (
    <>
      <rect width={W} height={H} fill="#b8dac6" />
      <path d="M50 75 h200 v168 a24 24 0 0 1 -24 24 H125 l-48 38 v-38 h-3 a24 24 0 0 1 -24 -24 Z" fill="#f8faf9" stroke="#123a2a" strokeWidth={7} strokeLinejoin="round" />
      <rect x={78} y={108} width={56} height={56} rx={6} fill="#123a2a" />
      <path d="M153 120 h68 M153 146 h50 M78 195 h143 M78 220 h110" stroke="#123a2a" strokeWidth={8} strokeLinecap="round" />
    </>
  );
}

const ART: Record<string, () => React.JSX.Element> = {
  'beginner-ai': Beginner,
  'ai-words': Words,
  'ai-small-business': Business,
  'stay-safe': Safe,
  'ai-periodic-table': Table,
  'ai-at-work': Work,
  'side-hustle': SideHustle,
  'whatsapp-business': WhatsAppBusiness,
};

export function Cover({ courseId, width = 150, className }: Props) {
  const Art = ART[courseId] ?? Generic;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={width} height={(width * H) / W} className={className} aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}
