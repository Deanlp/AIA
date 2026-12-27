import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

describe('paper outside a room', () => {
  it('has a colour for its main button: a pop-up sits on the page, not in a course room', () => {
    const root = [...css.matchAll(/^:root[^{]*\{([^}]*)\}/gm)].map((m) => m[1]).join('');
    expect(root).toMatch(/--paper-brand:\s*var\(--home\)/);
    expect(root).toMatch(/--on-paper-brand:\s*var\(--home-ink\)/);
  });
});
