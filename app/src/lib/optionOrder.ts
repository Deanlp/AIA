import type { CheckOption } from '../../content-pipeline/types.ts';

/** The letter shown beside an option: its place on the screen, not the key it's stored under. */
export const placeLetter = (i: number): string => 'ABCD'[i] ?? String(i + 1);

/** A new array in random order (Fisher-Yates). `random` is swapped out in tests. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export interface ShownOption extends CheckOption {
  letter: string;
}

/**
 * Picks an order the first time a question is shown and keeps it, so options never move
 * while the learner reads, chooses or sees the feedback.
 */
export function optionOrders(random: () => number = Math.random) {
  const orders = new Map<string, ShownOption[]>();
  return (q: { id: string; options: readonly CheckOption[] }): ShownOption[] => {
    let shown = orders.get(q.id);
    if (!shown) {
      shown = shuffle(q.options, random).map((o, i) => ({ ...o, letter: placeLetter(i) }));
      orders.set(q.id, shown);
    }
    return shown;
  };
}
