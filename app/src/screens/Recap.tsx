import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { CopyPrompts } from '../components/CopyPrompt.tsx';
import { Markdown } from '../components/Markdown.tsx';
import { MasterWay } from '../components/MasterWay.tsx';
import { iconFor } from '../components/AchievementCard.tsx';
import { useToast } from '../components/CelebrationToast.tsx';
import { useApp } from '../AppState.tsx';
import { Link, navigate, useLocation } from '../router.tsx';
import { course, lessonPosition, loadLesson, shortTitle } from '../lib/course.ts';
import { countLabel } from '../lib/format.ts';
import { topicForLesson } from '../lib/masters.ts';
import { lessonInCourseUrl, lessonRecap, mainPoints, type LessonRecap } from '../lib/recap.ts';
import { formatDate } from '../lib/time.ts';
import s from './Recap.module.css';

/** A finished lesson on one card: the badge it counts toward, its recap and its main points. Saves nothing. */
export function Recap() {
  const { store } = useApp();
  const { search } = useLocation();
  const courseId = search.get('course');
  const lessonId = search.get('lesson');
  const [recap, setRecap] = useState<LessonRecap | null>(null);
  /** null while loading, 'missing' when the week didn't load. */
  const [points, setPoints] = useState<string[] | 'missing' | null>(null);
  const card = useRef<HTMLElement>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      const [progress, badges] = await Promise.all([store.allProgress(), store.allBadges()]);
      if (!live) return;
      const found = lessonRecap(courseId, lessonId, progress, badges);
      if (!found) {
        navigate(course(courseId ?? undefined) ? `/course/${courseId}` : '/learn', { replace: true });
        return;
      }
      setRecap(found);
      const text = await loadLesson(found.lesson.id).then(mainPoints, () => 'missing' as const);
      if (live) setPoints(text);
    })();
    return () => {
      live = false;
    };
  }, [store, courseId, lessonId]);

  // Start at the card, for screen readers and the keyboard.
  useEffect(() => {
    if (recap) card.current?.focus({ preventScroll: true });
  }, [recap]);

  const room = course(courseId ?? undefined)?.id;
  if (!recap) return <Screen room={room} nav>{null}</Screen>;
  const { lesson } = recap;
  const topic = topicForLesson(lesson.id);

  return (
    <Screen room={room} nav>
      <Link href={lessonInCourseUrl(lesson)} className={`caption ${s.back}`}>
        <ArrowLeft size={20} aria-hidden="true" /> {shortTitle(lesson.courseId)}
      </Link>
      <article className={`paper enter ${s.card}`} aria-labelledby="recap-h" ref={card} tabIndex={-1} data-testid="recap">
        <WeekBadge recap={recap} />
        <div className={s.head}>
          <p className="caption">{`Week ${lesson.week}, ${lessonPosition(lesson).toLowerCase()}`}</p>
          <h1 className="title" id="recap-h">
            {lesson.title}
          </h1>
          <p className="caption">Finished {formatDate(recap.finishedAt)}</p>
        </div>
        <p className={s.recap}>{lesson.recap}</p>
        <section className={s.points} aria-labelledby="points-h" aria-busy={points === null}>
          <h2 className="overline" id="points-h">
            {lesson.task ? 'The steps' : 'The main points'}
          </h2>
          {points === 'missing' ? (
            <p className="body muted">
              {navigator.onLine
                ? 'The main points didn’t load just now. Check your internet connection, then open this recap again.'
                : `Week ${lesson.week} isn’t saved on your phone. Connect to the internet to see the main points.`}
            </p>
          ) : (
            points && (
              <>
                {/* The role keeps it a list in Safari, which drops it when the markers are hidden. */}
                <ol className={s.list} role="list">
                  {points.map((p) => (
                    <li key={p}>
                      <div>
                        <Markdown text={p} />
                      </div>
                    </li>
                  ))}
                </ol>
                <CopyPrompts text={points.join('\n\n')} />
              </>
            )
          )}
        </section>
        <div className={s.actions}>
          {topic && <MasterWay topic={topic} />}
          <Button full icon={BookOpen} onClick={() => navigate(`/session?course=${lesson.courseId}&lesson=${lesson.id}`)}>
            Read the lesson again
          </Button>
        </div>
      </article>
    </Screen>
  );
}

/** The badge of the lesson's week. Earned, a tap floats it up full screen. */
function WeekBadge({ recap: { lesson, badge, earnedAt, weekDone, weekTotal } }: { recap: LessonRecap }) {
  const { showBadge } = useToast();
  if (!badge) return null;
  const Icon = iconFor(badge);
  const left = weekTotal - weekDone;
  const earned = earnedAt !== undefined;
  const content = (
    <>
      <span className={`${s.medal} ${earned ? '' : s.notYet}`}>
        <svg className={s.ring} viewBox="0 0 100 100" aria-hidden="true">
          <circle className={s.track} cx="50" cy="50" r="46" />
          <circle className={s.fill} cx="50" cy="50" r="46" pathLength={weekTotal} strokeDasharray={`${earned ? weekTotal : weekDone} ${weekTotal}`} />
        </svg>
        <Icon size={36} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className={s.badgeText}>
        <span className="heading">{badge.name}</span>
        <span className="caption">
          {earned
            ? `Badge earned ${formatDate(earnedAt)}`
            : left > 0
              ? `Finish ${countLabel(left, 'more lesson')} in week ${lesson.week} to earn this badge`
              : `Every lesson in week ${lesson.week} done`}
        </span>
        {earned && <span className={s.hint}>Tap to see your badge</span>}
      </span>
    </>
  );
  return earned ? (
    <button type="button" className={s.badge} onClick={() => showBadge(badge)}>
      {content}
    </button>
  ) : (
    <div className={s.badge}>{content}</div>
  );
}
