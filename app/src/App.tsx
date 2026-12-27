import { useEffect, useRef } from 'react';
import { useApp } from './AppState.tsx';
import { navigate, useLocation } from './router.tsx';
import { Welcome } from './screens/Welcome.tsx';
import { Onboarding } from './screens/Onboarding.tsx';
import { Journey } from './screens/Journey.tsx';
import { Learn } from './screens/Learn.tsx';
import { CourseRoom } from './screens/CourseRoom.tsx';
import { SessionScreen } from './screens/Session.tsx';
import { MasterScreen } from './screens/Master.tsx';
import { MasterStepScreen } from './screens/MasterStep.tsx';
import { FastTrackScreen } from './screens/FastTrack.tsx';
import { Recap } from './screens/Recap.tsx';
import { Rewards } from './screens/Rewards.tsx';
import { Me } from './screens/Me.tsx';
import { Privacy } from './screens/Privacy.tsx';
import { SignInLink } from './screens/SignInLink.tsx';
import { DevComponents } from './screens/DevComponents.tsx';
import { DevMetrics } from './screens/DevMetrics.tsx';
import { isResumable, openSession, currentLesson } from './lib/sessionPlan.ts';
import { now } from './lib/time.ts';
import { checkReminder } from './lib/notifications.ts';
import { autoDownload, connectionType } from './lib/offline.ts';
import { lessonMeta, withKnownLessons } from './lib/course.ts';

export function App() {
  const { path } = useLocation();
  const { ready, settings, store } = useApp();
  const booted = useRef(false);

  // On open: resume an interrupted session (within 24h), reminders, Wi-Fi downloads.
  useEffect(() => {
    if (!ready || booted.current) return;
    booted.current = true;
    void (async () => {
      const onboarded = Boolean(settings?.onboarded);
      const progress = await store.allProgress();
      if (onboarded || progress.length > 0) {
        const sessions = await store.allSessions();
        const open = openSession(sessions);
        const cur = currentLesson(withKnownLessons(progress));
        const entry = location.pathname === '/' || location.pathname === '/learn';
        if (entry && open && isResumable(open, now()) && cur) navigate('/session', { replace: true });
        else if (location.pathname === '/' && onboarded) navigate('/learn', { replace: true });
      }
      void checkReminder(store);
      if (connectionType() === 'wifi') {
        const cur = currentLesson(withKnownLessons(progress));
        const meta = cur ? lessonMeta(cur.lessonId) : undefined;
        void autoDownload(meta?.courseId ?? settings?.courseId ?? 'beginner-ai', meta?.week ?? 1);
      }
    })();
  }, [ready, settings, store]);

  if (!ready) return null;

  if (path.startsWith('/course/')) return <CourseRoom key={path} id={decodeURIComponent(path.slice('/course/'.length))} />;
  const master = /^\/master\/([\w-]+)(?:\/(\d+))?\/?$/.exec(path);
  if (master) return master[2] ? <MasterStepScreen key={path} id={master[1]!} n={Number(master[2])} /> : <MasterScreen key={path} id={master[1]!} />;
  switch (path) {
    case '/':
      return <Welcome />;
    case '/onboarding':
      return <Onboarding />;
    case '/journey':
      return <Journey />;
    case '/learn':
      return <Learn />;
    case '/session':
      return <SessionScreen key={location.search} />;
    case '/fast-track':
      return <FastTrackScreen key={location.search} />;
    case '/recap':
      return <Recap key={location.search} />;
    case '/rewards':
      return <Rewards />;
    case '/me':
      return <Me />;
    case '/privacy':
      return <Privacy />;
    case '/signin':
      return <SignInLink />;
    case '/dev/components':
      return <DevComponents />;
    case '/dev/metrics':
      return <DevMetrics />;
    default:
      return <Learn />;
  }
}
