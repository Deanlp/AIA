import { useEffect, useId, useState } from 'react';
import { Bell, CircleCheck, Download, FileDown, MessageCircle, Save, Trash2, TriangleAlert, Lock, Settings as Cog, ToggleRight } from 'lucide-react';
import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { QuizOptionGroup } from '../components/QuizOption.tsx';
import { PermissionPrompt } from '../components/PermissionPrompt.tsx';
import { Sheet } from '../components/Sheet.tsx';
import { SignupStubSheet } from '../components/SignupStubSheet.tsx';
import { useApp } from '../AppState.tsx';
import { Link, navigate } from '../router.tsx';
import { readyLessons, readyCount, WEEKS } from '../lib/course.ts';
import { computeMetrics } from '../lib/metrics.ts';
import { now } from '../lib/time.ts';
import { downloadWeek, isWeekDownloaded } from '../lib/offline.ts';
import { notificationsSupported, permissionState, requestOsPermission } from '../lib/notifications.ts';
import { deleteEverything, downloadMyData } from '../lib/dataControls.ts';
import { REMINDER_TIMES } from './onboardingData.ts';
import { config } from '../config.ts';
import type { ThemeChoice } from '../lib/types.ts';
import s from './Me.module.css';

export function Me() {
  const { store, settings, saveSettings, award } = useApp();
  const themeId = useId();
  const reminderId = useId();
  const [stats, setStats] = useState({ done: 0, minutes: 0, badges: 0 });
  const [downloaded, setDownloaded] = useState<Record<number, boolean>>({});
  const [busyWeek, setBusyWeek] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [signup, setSignup] = useState(false);
  const [perm, setPerm] = useState(permissionState());

  useEffect(() => {
    void (async () => {
      const [p, ss, r, b] = await Promise.all([store.allProgress(), store.allSessions(), store.allReviews(), store.allBadges()]);
      const m = computeMetrics(ss, r, now());
      setStats({ done: p.filter((x) => x.status === 'done').length, minutes: m.minutesThisWeek, badges: b.length });
      const d: Record<number, boolean> = {};
      for (const w of WEEKS) if (readyCount(w.week) > 0) d[w.week] = await isWeekDownloaded(w.week);
      setDownloaded(d);
    })();
  }, [store]);

  const reminder = settings?.reminderTime ?? '';
  const denied = perm === 'denied' || settings?.notificationsDenied;

  const changeReminder = async (value: string) => {
    await saveSettings({ reminderTime: value || undefined });
    if (value) {
      await award(['quest-reminder'], true);
      // Ask in-app first. Never re-ask automatically after an OS denial.
      if (notificationsSupported() && permissionState() === 'default' && !settings?.notificationsDenied) setAsking(true);
    }
  };

  const onAllow = async () => {
    setAsking(false);
    const result = await requestOsPermission();
    setPerm(result);
    await saveSettings({ notificationsAsked: true, notificationsDenied: result === 'denied' });
  };

  const showSignup = config.features.signupStub && !settings?.signupStubDone;

  return (
    <>
      <Screen
        nav
        actions={
          showSignup ? (
            <Button full icon={Save} onClick={() => setSignup(true)}>
              Save my progress
            </Button>
          ) : (
            <Button full onClick={() => navigate('/learn')}>
              Keep learning
            </Button>
          )
        }
      >
        <div className="stack">
          <h1 className="display-lg">{settings?.firstName ?? 'Me'}</h1>
          <p className="caption">Learning as a guest. Everything is saved on this phone only.</p>
        </div>

        <section className={s.section} aria-labelledby="prog-h">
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
          <ProgressBar value={stats.done / 48} caption={`${stats.done} of 48 lessons in the course (${readyLessons.length} ready so far)`} started={stats.done > 0} label="Course progress" />
        </section>

        <section className={s.section} aria-labelledby="rem-h">
          <h2 className="heading" id="rem-h">
            Daily reminder
          </h2>
          <label className="body-strong" htmlFor={reminderId}>
            Remind me at
          </label>
          <select id={reminderId} className={s.select} value={reminder} onChange={(e) => void changeReminder(e.target.value)}>
            <option value="">No reminder</option>
            {[...new Set([...REMINDER_TIMES, ...(reminder ? [reminder] : [])])].sort().map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {reminder && perm === 'granted' && (
            <p className={`body ${s.saved}`}>
              <CircleCheck size={24} aria-hidden="true" /> Reminders are on: at most one a day.
            </p>
          )}
          {reminder && perm === 'default' && !denied && (
            <Button variant="secondary" full icon={Bell} onClick={() => setAsking(true)}>
              Turn on reminders
            </Button>
          )}
          {reminder && denied && (
            <div className="stack" data-testid="notification-steps">
              <p className="body">Reminders are blocked on this phone. To turn them on:</p>
              <ol className={s.steps}>
                <li className="body">
                  <Lock size={20} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'middle' }} /> Tap the lock or info icon next to the web address (or long-press the app icon and tap “App info”).
                </li>
                <li className="body">
                  <Cog size={20} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'middle' }} /> Open <strong>Notifications</strong> or <strong>Permissions</strong>.
                </li>
                <li className="body">
                  <ToggleRight size={20} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'middle' }} /> Switch notifications <strong>on</strong>, then come back here.
                </li>
              </ol>
            </div>
          )}
          {reminder && perm === 'unsupported' && <p className="caption">This browser can't show reminders. Adding the app to your home screen usually fixes this.</p>}
        </section>

        <section className={s.section} aria-labelledby="theme-h">
          <h2 className="heading" id={themeId}>
            Theme
          </h2>
          <QuizOptionGroup
            labelledBy={themeId}
            value={settings?.theme ?? 'system'}
            onChange={(k) => void saveSettings({ theme: k as ThemeChoice })}
            options={[
              { key: 'system', label: 'Same as my phone', showKey: false },
              { key: 'light', label: 'Light', showKey: false },
              { key: 'dark', label: 'Dark', showKey: false },
            ]}
          />
        </section>

        <section className={s.section} aria-labelledby="off-h">
          <h2 className="heading" id="off-h">
            Offline lessons
          </h2>
          <p className="body">Weeks you save here work with no data, even in airplane mode.</p>
          <ul className={s.weeks}>
            {WEEKS.map((w) =>
              readyCount(w.week) === 0 ? (
                <li key={w.week} className={s.weekRow}>
                  <span className="body">Week {w.week}</span>
                  <span className="caption">Coming soon</span>
                </li>
              ) : (
                <li key={w.week} className={s.weekRow}>
                  <span className="body">Week {w.week}</span>
                  {downloaded[w.week] ? (
                    <span className={`body ${s.saved}`}>
                      <CircleCheck size={24} aria-hidden="true" /> Saved
                    </span>
                  ) : (
                    <Button
                      variant="secondary"
                      icon={Download}
                      disabled={busyWeek === w.week}
                      onClick={async () => {
                        setBusyWeek(w.week);
                        try {
                          await downloadWeek(w.week);
                          setDownloaded((d) => ({ ...d, [w.week]: true }));
                        } finally {
                          setBusyWeek(null);
                        }
                      }}
                    >
                      {`Download week ${w.week}`}
                    </Button>
                  )}
                </li>
              ),
            )}
          </ul>
        </section>

        <section className={s.section} aria-labelledby="priv-h">
          <h2 className="heading" id="priv-h">
            Privacy and data
          </h2>
          <p className="body">
            Nothing leaves this phone. <Link href="/privacy">Read the privacy notice</Link>
          </p>
          <Button variant="secondary" full icon={FileDown} onClick={() => void downloadMyData(store)}>
            Download my data
          </Button>
          <Button variant="secondary" full icon={Trash2} onClick={() => setConfirmDelete(true)}>
            Delete everything
          </Button>
        </section>

        <Button variant="quiet" icon={MessageCircle} href={config.whatsappCommunityUrl} external>
          Join the WhatsApp community
        </Button>
      </Screen>

      {asking && reminder && (
        <PermissionPrompt
          question={`Get a reminder at ${reminder}?`}
          benefit={`A 2-minute lesson at ${reminder}, at most once a day.`}
          preview={{ title: 'Your 2-minute lesson is ready', body: `It's ${reminder}. One short lesson, then you're done for today.` }}
          confirmLabel="Turn on reminders"
          onConfirm={() => void onAllow()}
          onLater={() => {
            setAsking(false);
            void saveSettings({ notificationsAsked: true });
          }}
        />
      )}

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
            This removes your progress, badges, settings and saved lessons from this phone. It can't be undone.
          </p>
        </Sheet>
      )}

      {signup && <SignupStubSheet onClose={() => setSignup(false)} onDone={async () => void (await saveSettings({ signupStubDone: true }))} />}
    </>
  );
}
