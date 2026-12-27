import { createLucideIcon } from 'lucide-react';

/** Four people, each a little taller: one per step. An echo of the AI Basics cover. */
const HEIGHTS = [34, 46, 58, 72];

/** Filled for each step that's done. Say the count in words beside it: screen readers skip the picture. */
export function StepPeople({ done, size, className }: { done: number; size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      {HEIGHTS.map((h, i) => (
        <g key={h} fill={i < done ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={3}>
          <rect x={8 + i * 22} y={110 - h} width={17} height={h - 16} rx={8} />
          <circle cx={16.5 + i * 22} cy={99 - h} r={6.5} />
        </g>
      ))}
    </svg>
  );
}

const PERSON = { fill: 'currentColor', stroke: 'none' };
/** The same four people as a badge symbol, drawn like the other icons. */
export const PeopleIcon = createLucideIcon(
  'step-people',
  HEIGHTS.flatMap((h, i) => [
    ['rect', { ...PERSON, x: String(1.7 + i * 5.4), y: String(26.6 - h * 0.26), width: '4.4', height: String(h * 0.26 - 4), rx: '2.1', key: `body-${i}` }],
    ['circle', { ...PERSON, cx: String(3.9 + i * 5.4), cy: String(24.2 - h * 0.26), r: '1.8', key: `head-${i}` }],
  ]),
);
