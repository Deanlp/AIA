import { FastForward } from 'lucide-react';
import { Button } from './Button.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import { cardMinutes, cardsLeft, clearedTrack, fastTrackCards, fastTrackState, lessonsLeft } from '../lib/fastTrack.ts';
import { shortTitle } from '../lib/course.ts';
import { countLabel } from '../lib/format.ts';
import { now } from '../lib/time.ts';
import type { Progress } from '../lib/types.ts';
import s from './FastTrackWay.module.css';

export const fastTrackUrl = (courseId: string) => `/fast-track?course=${courseId}`;

/** What the fast track is, in two sentences. The numbers follow the course. */
export function FastTrackPitch({ cards }: { cards: number }) {
  return (
    <p className="body">
      Go through {cards} cards, one for each lesson. It takes about {countLabel(cardMinutes(cards), 'minute')}. Say what you can already do, and we’ll teach you only the rest.
    </p>
  );
}

/** The course page's way in to the fast track, back into it, and out of it again. */
export function FastTrackWay({ courseId, progress }: { courseId: string; progress: Progress[] }) {
  const { settings, saveSettings } = useApp();
  const track = settings?.fastTrack;
  const state = fastTrackState(courseId, progress, track);
  if (!state) return null;
  const open = () => navigate(fastTrackUrl(courseId));
  const clear = () => saveSettings({ fastTrack: clearedTrack(courseId, now()) });
  const left = lessonsLeft(courseId, progress, track).length;
  return (
    <section className={`paper ${s.way}`} aria-labelledby="fast-track-h" data-testid="fast-track-way" data-state={state}>
      <h2 className="heading" id="fast-track-h">
        {state === 'offer' ? 'Know some of this already?' : state === 'busy' ? 'Carry on with the fast track' : 'You’re on the fast track'}
      </h2>
      {state === 'offer' && (
        <>
          <FastTrackPitch cards={fastTrackCards(courseId, progress).length} />
          <Button full variant="secondary" icon={FastForward} onClick={open}>
            Take the fast track
          </Button>
        </>
      )}
      {state === 'busy' && (
        <>
          <p className="body">{countLabel(cardsLeft(courseId, progress, track).length, 'card')} left.</p>
          <Button full variant="secondary" icon={FastForward} onClick={open}>
            Carry on with the cards
          </Button>
        </>
      )}
      {state === 'on' && (
        <>
          <p className="body">{left > 0 ? `${countLabel(left, 'lesson')} left on your list.` : `You’ve covered ${shortTitle(courseId)}.`} You can still open any lesson you skipped.</p>
          <div>
            <Button full variant="quiet" onClick={() => void clear().then(open)}>
              Do the cards again
            </Button>
            <Button full variant="quiet" onClick={() => void clear()}>
              Take the full course instead
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
