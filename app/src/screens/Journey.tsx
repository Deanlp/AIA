import { Play } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { AchievementCard } from '../components/AchievementCard.tsx';
import { PathIllustration } from '../components/Illustration.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import { WEEKS, readyCount, readyLessons } from '../lib/course.ts';
import { BADGES } from '../lib/badges.ts';
import { goalExample } from './onboardingData.ts';
import s from './Journey.module.css';

/** "You in 6 weeks": the themes, locked badges and the first lesson tonight. */
export function Journey() {
  const { settings } = useApp();
  const first = readyLessons[0];
  const name = settings?.firstName;
  return (
    <Screen
      actions={
        <>
          <Button full icon={Play} onClick={() => navigate('/session?first=1')}>
            Start lesson 1
          </Button>
          <Button variant="quiet" full onClick={() => navigate('/learn')}>
            Look around first
          </Button>
        </>
      }
    >
      <div className="stack">
        <p className="overline muted">Your plan</p>
        <h1 className="display-xl">{name ? `${name}, in 6 weeks` : 'You in 6 weeks'}</h1>
        <p className="body-lg">
          You'll use AI with confidence for everyday tasks, and know when not to trust it. {goalExample(settings?.goal)}
        </p>
        <PathIllustration />
      </div>

      <section className="stack" aria-labelledby="weeks-h">
        <h2 className="heading" id="weeks-h">
          Six weekly themes
        </h2>
        <ol className={s.weeks}>
          {WEEKS.map((w) => {
            const n = readyCount(w.week);
            return (
              <li key={w.week} className={`${s.week} ${w.week === 1 ? s.current : ''}`}>
                <span className={s.num} aria-hidden="true">
                  {w.week}
                </span>
                <div>
                  <p className="body-strong">
                    Week {w.week}: {w.theme}
                  </p>
                  <p className="caption">
                    {n === 0 ? <span className={s.soon}>Coming soon</span> : n < 8 ? `${n} lesson ready · more coming soon` : '8 lessons · about 4 minutes each'}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="stack" aria-labelledby="badges-h">
        <h2 className="heading" id="badges-h">
          Badges to earn
        </h2>
        <div className={s.badges} tabIndex={0} role="group" aria-label="Badges: scroll sideways for more">
          {BADGES.filter((b) => b.kind === 'week').map((b) => (
            <AchievementCard key={b.id} badge={b} />
          ))}
        </div>
      </section>

      {first && (
        <section className={s.tonight} aria-labelledby="tonight-h">
          <p className="overline">Tonight</p>
          <h2 className="title" id="tonight-h">
            {first.title}
          </h2>
          <p className="caption">
            {first.minutes} min · Lesson 1 of 8 · no account needed
          </p>
        </section>
      )}
    </Screen>
  );
}
