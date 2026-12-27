import { useId, useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { Button } from '../components/Button.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { WeeklyThemeBanner } from '../components/WeeklyThemeBanner.tsx';
import { LessonCard } from '../components/LessonCard.tsx';
import { QuizOptionGroup } from '../components/QuizOption.tsx';
import { AchievementCard } from '../components/AchievementCard.tsx';
import { PermissionPrompt } from '../components/PermissionPrompt.tsx';
import { EarnedBadges } from '../components/EarnedBadges.tsx';
import { useToast } from '../components/CelebrationToast.tsx';
import { BADGES, QUESTS } from '../lib/badges.ts';
import { courses } from '../lib/course.ts';
import { shareAchievement } from '../lib/share.ts';

const WON = QUESTS.slice(1, 3);

/** Dev-only demo of the 8 components in every state. (Exempt from the one-primary rule.) */
export function DevComponents() {
  const toast = useToast();
  const q = useId();
  const [sel, setSel] = useState<string | null>('A');
  const [flip, setFlip] = useState(false);
  const [finished, setFinished] = useState(0);
  const [prompt, setPrompt] = useState(false);
  const [room, setRoom] = useState('beginner-ai');
  const badge = BADGES[4]!;
  const locked = BADGES[5]!;
  const opts = [
    { key: 'A', label: 'Format', why: "Short and friendly is the format, so that's there." },
    { key: 'B', label: 'Context' },
    { key: 'C', label: 'What', why: "Asking for a refund is the what, so that's there." },
  ];
  return (
    <div data-room={room} style={{ minHeight: '100dvh' }}>
    <main style={{ maxWidth: 640, margin: '0 auto', padding: 16, display: 'grid', gap: 32 }} data-dev="true">
      <h1 className="display-lg">Components</h1>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        {['home', ...courses.map((c) => c.id)].map((r) => (
          <Button key={r} variant={r === room ? 'primary' : 'secondary'} onClick={() => setRoom(r)}>
            {r}
          </Button>
        ))}
      </div>

      <section className="stack">
        <h2 className="title">Type scale</h2>
        <p className="display-xl">Display XL</p>
        <p className="display-lg">Display LG</p>
        <p className="title">Title</p>
        <p className="heading">Heading</p>
        <p className="body-lg">Body LG: all lesson copy.</p>
        <p className="body">Body: UI copy.</p>
        <p className="body-strong">Body strong</p>
        <p className="subtitle">Subtitle, italic</p>
        <p className="caption">Caption · metadata</p>
        <p className="overline">Overline</p>
      </section>

      <section className="stack">
        <h2 className="title">1. Button</h2>
        <Button iconAfter={ArrowRight}>Keep going</Button>
        <Button variant="secondary">Download week 2</Button>
        <Button variant="quiet">Stop here</Button>
        <Button tone="danger" icon={Trash2}>
          Delete everything
        </Button>
        <Button disabled>Check answer</Button>
      </section>

      <section className="stack">
        <h2 className="title">2. ProgressBar</h2>
        <ProgressBar value={0} caption="First answer: never 0%" />
        <ProgressBar value={0.4} caption="Lesson 2 of 3 · screen 2 of 6" />
        <ProgressBar value={1} caption="Week 1: 8 of 8 lessons" />
      </section>

      <section className="stack">
        <h2 className="title">3. WeeklyThemeBanner</h2>
        <WeeklyThemeBanner title="Asking well" />
      </section>

      <section className="stack">
        <h2 className="title">4. LessonCard + 5. QuizOption</h2>
        <LessonCard
          caption="Lesson 1 of 8, about 2 min"
          heading="The 4-part prompt"
          question={
            <>
              <p className="body-lg" id={q}>
                Which part is missing from “Write a short, friendly email asking for a refund”?
              </p>
              <QuizOptionGroup labelledBy={q} value={sel} onChange={setSel} options={opts} />
            </>
          }
          action={<Button full>Check answer</Button>}
        >
          <p className="body-lg">
            Good prompts have 4 parts: <strong>who</strong>, <strong>what</strong>, <strong>context</strong> and <strong>format</strong>.
          </p>
        </LessonCard>
        <p className="caption">Answered: wrong (A) and correct (B)</p>
        <QuizOptionGroup labelledBy={q} value="A" onChange={() => {}} options={opts} answered correctKey="B" />
        <QuizOptionGroup labelledBy={q} value="B" onChange={() => {}} options={opts} answered correctKey="B" />
      </section>

      <section className="stack">
        <h2 className="title">6. AchievementCard</h2>
        <div className="row" style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <AchievementCard
            badge={badge}
            earned={{ dateText: '1 December 2026', weekText: 'Week 2', stat: '9 lessons done so far' }}
            flipped={flip}
            onFlip={() => setFlip(!flip)}
            onShare={() => void shareAchievement(badge, '1 December 2026', 'status')}
          />
          <AchievementCard badge={locked} />
        </div>
        <Button variant="secondary" onClick={() => void shareAchievement(badge, '1 December 2026', 'wide')}>
          Wide PNG
        </Button>
      </section>

      <section className="stack">
        <h2 className="title">7. CelebrationToast</h2>
        <Button
          variant="secondary"
          onClick={() => {
            toast.celebrate({ title: 'You earned “First lesson”', body: 'I finished my first AI lesson' });
            toast.celebrate({ title: 'You earned “First try”', body: 'I tried AI for real, not just read about it' });
          }}
        >
          Queue two toasts
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            for (const b of WON) toast.celebrate({ title: `You earned “${b.name}”`, body: b.line, badge: b });
          }}
        >
          Queue two badges
        </Button>
        <Button variant="secondary" onClick={() => setFinished((n) => n + 1)}>
          Finish a lesson with two badges
        </Button>
        {finished > 0 && <EarnedBadges key={finished} badges={WON} />}
      </section>

      <section className="stack">
        <h2 className="title">8. PermissionPrompt</h2>
        <Button variant="secondary" onClick={() => setPrompt(true)}>
          Show prompt
        </Button>
        {prompt && (
          <PermissionPrompt
            question="Get a reminder at 20:00?"
            benefit="A short lesson at 20:00, at most once a day."
            preview={{ title: 'Your short lesson is ready', body: "It's 20:00. One short lesson, then you're done for today." }}
            confirmLabel="Turn on reminders"
            onConfirm={() => setPrompt(false)}
            onLater={() => setPrompt(false)}
          />
        )}
      </section>
    </main>
    </div>
  );
}
