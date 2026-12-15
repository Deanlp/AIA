import { useEffect, useId, useState } from 'react';
import { CircleCheck, Circle, Flame, UserPlus, Users } from 'lucide-react';
import { Button } from './Button.tsx';
import { useApp } from '../AppState.tsx';
import { acceptInvite, buddyMessage, clearPendingInvite, createInviteLink, inviteFrom, leaveBuddy, pendingInvite, shareInvite, syncBuddy } from '../lib/buddy.ts';
import { BUDDY_STREAK_STEP } from '../lib/badges.ts';
import { learnedDays, sharedStreak } from '../lib/streak.ts';
import { dayKey, now } from '../lib/time.ts';
import s from './BuddyCard.module.css';

interface Props {
  /** "learn": only shows an invite to answer or the buddy's day. "rewards": also lets the learner invite or stop. */
  place: 'learn' | 'rewards';
}

/** Learn with a buddy: answer an invite, send one, or see how the buddy is doing today. */
export function BuddyCard({ place }: Props) {
  const { store, settings, refresh, saveSettings, award } = useApp();
  const id = useId();
  const [myDays, setMyDays] = useState<string[]>([]);
  const [invite, setInvite] = useState<{ code: string; from: string } | null>(null);
  const [name, setName] = useState(settings?.firstName ?? '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // My days, a fresh look at the buddy, and any invite waiting from a link.
  useEffect(() => {
    let live = true;
    void (async () => {
      const days = [...learnedDays(await store.allSessions())];
      if (live) setMyDays(days);
      const buddy = await syncBuddy(store);
      if (buddy !== undefined) await refresh();
      const code = pendingInvite();
      if (code && !buddy) {
        try {
          const from = await inviteFrom(code);
          if (from === null) clearPendingInvite();
          else if (live) setInvite({ code, from: from || 'A friend' });
        } catch {
          /* offline: ask again next time */
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [store, refresh]);

  const buddyName = settings?.buddyName;
  const buddyDays = settings?.buddyDays ?? [];
  const together = buddyName !== undefined ? sharedStreak(myDays, buddyDays, now()) : 0;

  // Badges for having a buddy and for a week of learning on the same days.
  useEffect(() => {
    if (buddyName === undefined) return;
    void award(['buddy-joined', ...(together >= BUDDY_STREAK_STEP ? ['buddy-streak-7'] : [])], true);
  }, [buddyName, together, award]);

  const nameField = !settings?.firstName && (
    <div className={s.field}>
      <label className="body-strong" htmlFor={`${id}-name`}>
        Your first name
      </label>
      <input id={`${id}-name`} className={s.input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={30} />
      <p className="caption">Your buddy sees this name.</p>
    </div>
  );

  const firstName = () => (settings?.firstName ?? name).trim();
  const keepName = async () => {
    if (!settings?.firstName && name.trim()) await saveSettings({ firstName: name.trim() });
  };

  if (invite && buddyName === undefined) {
    return (
      <section className={`paper ${s.card}`} aria-labelledby={`${id}-h`}>
        <p className="overline">Learn with a buddy</p>
        <h2 className="heading" id={`${id}-h`}>
          {invite.from} invited you to learn together
        </h2>
        <p className="body">You'll each see whether the other learned today, and keep a streak going together. Your lessons and answers stay private.</p>
        {nameField}
        {msg && (
          <p className="body" role="status">
            {msg}
          </p>
        )}
        <Button
          variant="secondary"
          full
          icon={Users}
          disabled={busy || !firstName()}
          onClick={async () => {
            setBusy(true);
            setMsg(null);
            try {
              await keepName();
              await acceptInvite(store, settings, invite.code, firstName());
              setInvite(null);
              await refresh();
            } catch (e) {
              setMsg(buddyMessage(e));
            }
            setBusy(false);
          }}
        >
          Learn together
        </Button>
        <Button
          variant="quiet"
          full
          onClick={() => {
            clearPendingInvite();
            setInvite(null);
          }}
        >
          No thanks
        </Button>
      </section>
    );
  }

  if (buddyName !== undefined) {
    const learnedToday = buddyDays.includes(dayKey(now()));
    return (
      <section className={`paper ${s.card}`} aria-labelledby={`${id}-h`}>
        <p className="overline">Your buddy</p>
        <h2 className="heading" id={`${id}-h`}>
          Learning with {buddyName || 'your buddy'}
        </h2>
        <p className={`body ${s.row}`}>
          {learnedToday ? <CircleCheck size={24} aria-hidden="true" /> : <Circle size={24} aria-hidden="true" />}
          {learnedToday ? `${buddyName || 'Your buddy'} learned today` : `${buddyName || 'Your buddy'} hasn't learned yet today`}
        </p>
        {together >= 2 && (
          <p className={`body-strong ${s.row}`}>
            <Flame size={24} aria-hidden="true" /> {together}-day buddy streak
          </p>
        )}
        {msg && (
          <p className="body" role="status">
            {msg}
          </p>
        )}
        {place === 'rewards' && (
          <Button
            variant="quiet"
            full
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await leaveBuddy(store);
                await refresh();
              } catch (e) {
                setMsg(buddyMessage(e));
              }
              setBusy(false);
            }}
          >
            Stop learning together
          </Button>
        )}
      </section>
    );
  }

  if (place !== 'rewards') return null;

  return (
    <section className={`paper ${s.card}`} aria-labelledby={`${id}-h`}>
      <p className="overline">Learn with a buddy</p>
      <h2 className="heading" id={`${id}-h`}>
        Invite a friend to learn with you
      </h2>
      <p className="body">When they join, you'll each see whether the other learned today and build a buddy streak. You both earn the Study buddy badge.</p>
      {nameField}
      {msg && (
        <p className="body" role="status">
          {msg}
        </p>
      )}
      <Button
        variant="secondary"
        full
        icon={UserPlus}
        disabled={busy || !firstName()}
        onClick={async () => {
          setBusy(true);
          setMsg(null);
          try {
            await keepName();
            const link = await createInviteLink(store, settings, firstName());
            const how = await shareInvite(link, firstName());
            if (how === 'copied') setMsg('Invite link copied. Paste it into a chat with your friend.');
            else if (how === 'shared') setMsg("Invite sent. When your friend joins, you'll see them here.");
            await refresh();
          } catch (e) {
            setMsg(buddyMessage(e));
          }
          setBusy(false);
        }}
      >
        Invite a buddy
      </Button>
    </section>
  );
}
