import { describe, expect, it } from 'vitest';
import { optionOrders, shuffle } from './optionOrder.ts';

const q = { id: 'w1-l1-q1', options: [{ key: 'A', text: 'one' }, { key: 'B', text: 'two' }, { key: 'C', text: 'three' }] };

describe('shuffle', () => {
  it('keeps every item and leaves the original alone', () => {
    const items = ['a', 'b', 'c', 'd'];
    expect(shuffle(items).sort()).toEqual(items);
    expect(items).toEqual(['a', 'b', 'c', 'd']);
  });

  it('puts the right answer in every place about equally often', () => {
    const places = [0, 0, 0];
    for (let n = 0; n < 6000; n++) places[shuffle(q.options).findIndex((o) => o.key === 'B')]!++;
    for (const count of places) expect(Math.abs(count - 2000)).toBeLessThan(250);
  });
});

describe('optionOrders', () => {
  it('letters follow the place on the screen, and keys stay with their text', () => {
    const shown = optionOrders(() => 0)(q);
    expect(shown.map((o) => o.letter)).toEqual(['A', 'B', 'C']);
    expect(shown.map((o) => o.key)).not.toEqual(['A', 'B', 'C']);
    for (const o of shown) expect(q.options.find((x) => x.key === o.key)?.text).toBe(o.text);
  });

  it('keeps one order for a question until the session is opened again', () => {
    const order = optionOrders();
    const first = order(q);
    for (let n = 0; n < 20; n++) expect(order(q)).toBe(first);
  });
});
