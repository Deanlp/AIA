/** Lightweight inline illustrations (no image downloads). Shapes only, token colours. */
export function QueueIllustration() {
  return (
    <svg viewBox="0 0 240 140" width="100%" height="140" role="img" aria-label="People waiting in a queue, one looking at a phone">
      <rect x="0" y="112" width="240" height="6" rx="3" fill="var(--line)" />
      <circle cx="40" cy="50" r="14" fill="var(--surface-300)" stroke="var(--ink)" strokeWidth="2" />
      <rect x="26" y="66" width="28" height="46" rx="12" fill="var(--surface-300)" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="96" cy="44" r="15" fill="var(--brand-tint)" stroke="var(--ink)" strokeWidth="2" />
      <rect x="80" y="61" width="32" height="51" rx="13" fill="var(--brand)" stroke="var(--ink)" strokeWidth="2" />
      <rect x="104" y="70" width="14" height="22" rx="3" fill="var(--surface-200)" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="154" cy="50" r="14" fill="var(--surface-300)" stroke="var(--ink)" strokeWidth="2" />
      <rect x="140" y="66" width="28" height="46" rx="12" fill="var(--surface-300)" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="206" cy="24" r="14" fill="var(--highlight)" stroke="var(--ink)" strokeWidth="2" />
    </svg>
  );
}

export function PathIllustration() {
  return (
    <svg viewBox="0 0 240 90" width="100%" height="90" role="img" aria-label="A path with six stops">
      <path d="M10 70 C 60 10, 100 90, 140 40 S 210 20, 230 30" fill="none" stroke="var(--line)" strokeWidth="6" strokeLinecap="round" />
      {[[10, 70], [52, 40], [96, 62], [140, 40], [186, 26], [230, 30]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="9" fill={i === 0 ? 'var(--brand)' : 'var(--surface-200)'} stroke="var(--ink)" strokeWidth="2" />
      ))}
    </svg>
  );
}
