import { useEffect, useState } from 'react';
import { CircleCheck, Download, FileDown, MessageCircle, Save, Trash2, TriangleAlert } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { ProgressInfoSheet } from '../components/SignupStubSheet.tsx';
import { useApp } from '../AppState.tsx';
import { Link } from '../router.tsx';
import { courses, lessons, shortTitle, withKnownLessons } from '../lib/course.ts';
import { minutesLearned } from '../lib/learningTime.ts';
import { badgeDef } from '../lib/badges.ts';
import { now } from '../lib/time.ts';
import { downloadWeek, isWeekDownloaded } from '../lib/offline.ts';
import { deleteEverything, downloadMyData } from '../lib/dataControls.ts';
import { config } from '../config.ts';
import { useAccount, useProgressButtonLabel } from '../lib/account.ts';
import s from './Me.module.css';

export function Me() {
  const { store, settings } = useApp();
  const [stats, setStats] = useState({ done: 0, minutes: 0, badges: 0 });
  const [downloaded, setDownloaded] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [signup, setSignup] = useState(false);
  const account = useAccount();
  const progressLabel = useProgressButtonLabel();

  useEffect(() => {
    void (async () => {
      const [p, b] = await Promise.all([store.allProgress(), store.allBadges()]);
      setStats({ done: withKnownLessons(p).filter((x) => x.status === 'done').length, minutes: minutesLearned(p, now()), badges: b.filter((x) => badgeDef(x.badgeId)).length });
      const d: Record<string, boolean> = {};
      for (const c of courses) for (const w of c.weeks) d[`${c.id}/${w.week}`] = await isWeekDownloaded(c.id, w.week);
      setDownloaded(d);
    })();
  }, [store]);

  return (
    <>
      <Screen
        room="home"
        nav
        actions={
          <Button full icon={Save} onClick={() => setSignup(true)}>
            {progressLabel}
          </Button>
        }
      >
        <div className="stack">
          <h1 className="display-lg">{settings?.firstName ?? 'Me'}</h1>
          <p className="caption">
            {account ? `Signed in as ${account.email}. Your progress is saved to your account.` : 'Learning as a guest. Your progress stays in this browser on this device.'}
          </p>
        </div>

        <section className={`paper ${s.section}`} aria-labelledby="prog-h">
          <h2 className="heading" id="prog-h">
            My progress
          </h2>
          <div className={s.stats}>
            <p className={s.stat}>
              <span className={s.statNum}>{stats.done}</span>
              <span className="caption">lessons done</span>
            </p>
            <p className={s.stat}>
              <span className={s.statNum}>{stats.minutes}</span>
              <span className="caption">minutes this week</span>
            </p>
            <p className={s.stat}>
              <span className={s.statNum}>{stats.badges}</span>
              <span className="caption">badges</span>
            </p>
          </div>
          <ProgressBar value={stats.done / lessons.length} caption={`${stats.done} of ${lessons.length} lessons across ${courses.length} courses`} started={stats.done > 0} label="All courses" />
        </section>

        <section className={`paper ${s.section}`} aria-labelledby="off-h">
          <h2 className="heading" id="off-h">
            Offline lessons
          </h2>
          <p className="body">Courses you save here work with no data, even in airplane mode. Week 1 of every course is already saved.</p>
          <ul className={s.weeks}>
            {courses.map((c) => {
              const saved = c.weeks.filter((w) => downloaded[`${c.id}/${w.week}`]).length;
              const all = saved === c.weekCount;
              return (
                <li key={c.id} className={s.weekRow}>
                  <span className="body">
                    {shortTitle(c.id)}
                    <br />
                    <span className="caption">{all ? (c.weekCount === 1 ? '1 week saved' : `All ${c.weekCount} weeks saved`) : `${saved} of ${c.weekCount} weeks saved`}</span>
                  </span>
                  {all ? (
                    <span className={`body ${s.saved}`}>
                      <CircleCheck size={24} aria-hidden="true" /> Saved
                    </span>
                  ) : (
                    <Button
                      variant="secondary"
                      icon={Download}
                      disabled={busy === c.id}
                      aria-label={`Download ${shortTitle(c.id)}`}
                      onClick={async () => {
                        setBusy(c.id);
                        try {
                          for (const w of c.weeks) {
                            await downloadWeek(c.id, w.week);
                            setDownloaded((d) => ({ ...d, [`${c.id}/${w.week}`]: true }));
                          }
                        } finally {
                          setBusy(null);
                        }
                      }}
                    >
                      Download
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className={`paper ${s.section}`} aria-labelledby="priv-h">
          <h2 className="heading" id="priv-h">
            Privacy and data
          </h2>
          <p className="body">
            {account ? 'Your learning data is on this phone and saved to your account.' : 'Your learning data stays in this browser on this device.'}{' '}
            <Link href="/privacy">Read the privacy notice</Link>
          </p>
          <p className="caption">You can download a copy of your data, but you cannot restore it in the app.</p>
          <Button variant="secondary" full icon={FileDown} onClick={() => void downloadMyData(store)}>
            Download my data
          </Button>
          <Button variant="secondary" full icon={Trash2} onClick={() => setConfirmDelete(true)}>
            Delete everything
          </Button>
        </section>

        {config.whatsappCommunityUrl && (
          <Button variant="quiet" icon={MessageCircle} href={config.whatsappCommunityUrl} external>
            Join the WhatsApp community
          </Button>
        )}
      </Screen>

      {confirmDelete && (
        <Sheet
          title="Delete everything?"
          onClose={() => setConfirmDelete(false)}
          actions={
            <>
              <Button full tone="danger" icon={Trash2} onClick={() => void deleteEverything(store)}>
                Delete everything
              </Button>
              <Button variant="quiet" full onClick={() => setConfirmDelete(false)}>
                Keep my data
              </Button>
            </>
          }
        >
          <p className={`body ${s.notice}`}>
            <TriangleAlert size={24} aria-hidden="true" />
            This removes your progress, badges, settings and saved lessons from this phone, and ends buddy mode if you use it.
            {account ? ' It also deletes your account and the progress saved to it, on every phone.' : ''} It can’t be undone.
          </p>
        </Sheet>
      )}

      {signup && <ProgressInfoSheet onClose={() => setSignup(false)} />}
    </>
  );
}
