// From app/src/styles/tokens.css (the SMME AI Academy design system). Keep in sync.
export const paper = { bg: '#fbf8f3', ink: '#1d1b1a', muted: '#5b5652', line: '#ddd6cc' };
export const highlight = { bg: '#6b4226', ink: '#ffffff' };
export const fonts = {
  serif: 'Newsreader, Georgia, serif',
  sans: '"Instrument Sans", system-ui, sans-serif',
};

/** Each course has its own room colour and ink (all pairs pass 4.5:1). */
export const rooms: Record<string, { bg: string; ink: string; onInk: string }> = {
  'beginner-ai': { bg: '#fbb162', ink: '#16204d', onInk: '#fbe3c3' },
  'ai-words': { bg: '#2e2e2e', ink: '#eeece7', onInk: '#2e2e2e' },
  'ai-small-business': { bg: '#b8ad6b', ink: '#24210f', onInk: '#f1ecd0' },
  'stay-safe': { bg: '#6f2338', ink: '#f8e4e8', onInk: '#6f2338' },
  'ai-periodic-table': { bg: '#c9966f', ink: '#15193b', onInk: '#f3e4d6' },
};
export const room = (id: string) => rooms[id] ?? rooms['beginner-ai']!;
