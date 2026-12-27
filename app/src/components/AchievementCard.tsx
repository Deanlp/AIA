import { Award, BookOpenCheck, Clock, Lock, MessageSquareText, PencilLine, Send, ShieldCheck, Sparkles, Wrench, FileCheck, Share2, RotateCcw, Flame, Library, GraduationCap, Compass, Brain, Undo2, Sunrise, Moon, Megaphone, Users, HeartHandshake, ListChecks, type LucideIcon } from 'lucide-react';
import type { BadgeDef } from '../lib/badges.ts';
import { Button } from './Button.tsx';
import { PeopleIcon } from './StepPeople.tsx';
import s from './AchievementCard.module.css';

const ICONS: Record<string, LucideIcon> = {
  'quest-reminder': Clock,
  'quest-lesson-1': BookOpenCheck,
  'quest-first-prompt': Sparkles,
  'week-1': MessageSquareText,
  'week-2': PencilLine,
  'week-3': Send,
  'week-4': FileCheck,
  'week-5': ShieldCheck,
  'week-6': Wrench,
  explorer: Compass,
  'sharp-mind': Brain,
  comeback: Undo2,
  'early-bird': Sunrise,
  'night-owl': Moon,
  'proud-of-it': Megaphone,
  'buddy-joined': Users,
  'buddy-streak-7': HeartHandshake,
};

export function iconFor(badge: BadgeDef): LucideIcon {
  const fixed = ICONS[badge.id];
  if (fixed) return fixed;
  if (badge.id.startsWith('streak-')) return Flame;
  if (badge.id.startsWith('lessons-')) return Library;
  if (badge.kind === 'course') return GraduationCap;
  if (badge.kind === 'master') return PeopleIcon;
  if (badge.kind === 'track') return ListChecks;
  return badge.week ? WEEK_ICONS[(badge.week - 1) % WEEK_ICONS.length]! : Award;
}

/** A topic badge wears its course's colours. Spread on the element around the badge. */
export function badgeTint(badge: BadgeDef): { 'data-topic'?: string } {
  return badge.kind === 'master' ? { 'data-topic': badge.courseId } : {};
}

const WEEK_ICONS: LucideIcon[] = [MessageSquareText, PencilLine, Send, FileCheck, ShieldCheck, Wrench];

export interface EarnedInfo {
  dateText: string;
  weekText: string;
  stat: string;
}

interface Props {
  badge: BadgeDef;
  earned?: EarnedInfo;
  flipped?: boolean;
  isNew?: boolean;
  onFlip?: () => void;
  onShare?: () => void;
}

/** 220x300 flip card. Front: earned or locked. Back: first-person line, date, stat, share. */
export function AchievementCard({ badge, earned, flipped = false, isNew, onFlip, onShare }: Props) {
  const Icon = iconFor(badge);
  if (!earned) {
    return (
      <div className={s.scene} data-testid={`badge-${badge.id}`} data-locked="true">
        <div className={s.card}>
          <div className={`paper ${s.face} ${s.front} ${s.locked}`} aria-label={`${badge.name}, locked. ${badge.howToEarn}.`} role="group">
            <p className="overline">Locked</p>
            <div className={s.disc}>
              <Lock size={24} strokeWidth={2} aria-hidden="true" />
            </div>
            <h3 className={`title ${s.name}`}>{badge.name}</h3>
            <p className="caption">{badge.howToEarn}</p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={`${s.scene} ${flipped ? s.flipped : ''}`} data-testid={`badge-${badge.id}`} {...badgeTint(badge)}>
      {isNew && <span className={s.new} aria-label="New" role="img" />}
      <div className={s.card}>
        <button
          type="button"
          className={`${s.face} ${s.front}`}
          onClick={onFlip}
          aria-expanded={flipped}
          aria-label={`${badge.name}. Earned. Show details`}
          inert={flipped || undefined}
        >
          <span className="overline">Earned</span>
          <span className={s.disc}>
            <Icon size={32} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className={`title ${s.name}`}>{badge.name}</span>
        </button>
        <div className={`paper ${s.face} ${s.back}`} inert={!flipped || undefined} aria-hidden={!flipped}>
          <button type="button" className={s.turn} onClick={onFlip} aria-label={`Turn ${badge.name} back over`}>
            <RotateCcw size={24} strokeWidth={2} aria-hidden="true" />
          </button>
          <div className={s.backBody}>
            <p className={s.line}>“{badge.line}”</p>
            <p className="caption">
              {earned.dateText}, {earned.weekText}
            </p>
            <p className="caption">{earned.stat}</p>
          </div>
          <div className={s.backAction}>
            <Button full icon={Share2} onClick={onShare}>
              Share my win
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
