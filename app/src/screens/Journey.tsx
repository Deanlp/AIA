import { Play } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { AchievementCard } from '../components/AchievementCard.tsx';
import { Cover } from '../components/Cover.tsx';
import { useApp } from '../AppState.tsx';
import { navigate } from '../router.tsx';
import { course, courseLessons, DEFAULT_COURSE, lessonPosition, shortTitle } from '../lib/course.ts';
import { countLabel } from '../lib/format.ts';
import { courseBadges } from '../lib/badges.ts';
import { goalFeedback } from './onboardingData.ts';
import s from './Journey.module.css';

/** "You in N weeks": the chosen course's weekly themes, its badges and the first lesson tonight. */
export function Journey() {
  const { settings } = useApp();
  const c = course(settings?.courseId) ?? course(DEFAULT_COURSE)!;
  const first = courseLessons(c.id)[0];
  const name = settings?.firstName;
  return (
    <Screen
      room={c.id}
      actions={
        <>
          <Button full icon={Play} onClick={() => navigate(`/session?course=${c.id}&first=1`)}>
            Start lesson 1
          </Button>
          <Button variant="quiet" full onClick={() => navigate('/learn')}>
            See all courses
          </Button>
        </>
      }
    >
      <div className="stack">
        <div className={s.head}>
          <div>
            <p className="overline">Your plan</p>
            <h1 className="display-xl">{name ? `${name}, in ${countLabel(c.weekCount, 'week')}` : `You in ${countLabel(c.weekCount, 'week')}`}</h1>
          </div>
          <Cover courseId={c.id} width={84} />
        </div>
        <p className="subtitle">{shortTitle(c.id)}</p>
        <hr className="rule" />
        <p className="body-lg">{goalFeedback(settings?.goal) || c.description}</p>
      </div>

      <section className="stack" aria-labelledby="weeks-h">
        <h2 className="title" id="weeks-h">
          Week by week
        </h2>
        <ol className={s.weeks}>
          {c.weeks.map((w) => (
            <li key={w.week} className={s.week}>
              <span className={s.num} aria-hidden="true">
                {w.week}
              </span>
              <div>
                <p className="heading">
                  <span className="sr-only">Week {w.week}: </span>
                  {w.theme}
                </p>
                <p className="body">{w.intro}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="stack" aria-labelledby="badges-h">
        <h2 className="title" id="badges-h">
          Badges to earn
        </h2>
        <div className={s.badges} tabIndex={0} role="group" aria-label="Badges: scroll sideways for more">
          {courseBadges(c.id).map((b) => (
            <AchievementCard key={b.id} badge={b} />
          ))}
        </div>
      </section>

      {first && (
        <section className={`paper ${s.tonight}`} aria-labelledby="tonight-h">
          <p className="overline">Tonight</p>
          <h2 className="title" id="tonight-h">
            {first.title}
          </h2>
          <p className="caption">{first.minutes} min · {lessonPosition(first)} · no account needed</p>
        </section>
      )}
    </Screen>
  );
}
