import { useEffect, useRef, useState } from 'react';
import { CircleCheck, FastForward } from 'lucide-react';
import { QuizOptionGroup } from './QuizOption.tsx';
import { useApp } from '../AppState.tsx';
import { asksPace, cardMinutes, fastTrackCards } from '../lib/fastTrack.ts';
import { countLabel } from '../lib/format.ts';
import type { LengthChoice, Pace } from '../lib/types.ts';
import s from './PaceCheck.module.css';

const ANSWERS = [
  { key: 'easy', label: 'Too easy' },
  { key: 'right', label: 'Just right' },
  { key: 'much', label: 'Too much' },
] as const;
export type PaceAnswer = (typeof ANSWERS)[number]['key'];

/** Asks once how the course is going, after enough lessons to judge it. "Too easy" leads to the fast track. */
export function PaceCheck({ courseId, value, onChange }: { courseId: string; value: PaceAnswer | null; onChange: (pace: PaceAnswer) => void }) {
  const { store, saveSettings } = useApp();
  const [cards, setCards] = useState(0);
  const before = useRef<LengthChoice | undefined>(undefined);

  useEffect(() => {
    let live = true;
    void (async () => {
      const [progress, settings] = await Promise.all([store.allProgress(), store.getSettings()]);
      if (!live || !asksPace(courseId, progress, settings)) return;
      before.current = settings?.lengthChoice;
      setCards(fastTrackCards(courseId, progress).length);
      // Showing it once is enough: whoever leaves it unanswered still has the way in on the course page.
      await saveSettings({ pace: 'asked' });
    })();
    return () => {
      live = false;
    };
  }, [store, saveSettings, courseId]);

  if (!cards) return null;
  const pick = (key: string) => {
    const pace = key as Exclude<Pace, 'asked'>;
    onChange(pace);
    void saveSettings({ pace, lengthChoice: pace === 'much' ? 'quick' : before.current });
  };
  return (
    <section className={`paper ${s.check}`} aria-labelledby="pace-h" data-testid="pace-check">
      <h2 className="heading" id="pace-h">
        How’s it going?
      </h2>
      <QuizOptionGroup labelledBy="pace-h" value={value} onChange={pick} options={ANSWERS.map((a) => ({ ...a, showKey: false }))} />
      {value && (
        <p className={`body ${s.reply} ${value === 'easy' ? '' : s.good}`} role="status">
          {value === 'easy' ? <FastForward size={24} aria-hidden="true" /> : <CircleCheck size={24} aria-hidden="true" />}
          {value === 'easy'
            ? `Then skip what you know. There are ${cards} cards left, about ${countLabel(cardMinutes(cards), 'minute')}, and we’ll teach you only the rest.`
            : value === 'right'
              ? 'Good. We’ll carry on as we are.'
              : 'Then we’ll keep it to one lesson a day. You can stop after any lesson, and “Try it now” is always optional.'}
        </p>
      )}
    </section>
  );
}
