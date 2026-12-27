import { masters } from 'virtual:masters';
import type { LessonQuestion, MasterScreen, MasterStep, MasterTopic } from '../../content-pipeline/types.ts';
import type { Progress } from './types.ts';

export type { LessonQuestion, MasterScreen, MasterStep, MasterTopic };

/** Master this: a few in-depth topics, each in four steps that take more and more help away. */
export const masterTopics: MasterTopic[] = masters;

/**
 * Steps are saved in the same table as lessons, under ids like "master-ask-well-1".
 * They aren't lessons, so anything that counts lessons leaves them out.
 */
export const isMasterId = (id: string): boolean => id.startsWith('master-');

export function masterTopic(id: string | undefined): MasterTopic | undefined {
  return masterTopics.find((t) => t.id === id);
}

/** The topic a lesson leads to, if any. */
export function topicForLesson(lessonId: string): MasterTopic | undefined {
  return masterTopics.find((t) => t.lessons.includes(lessonId));
}

export function topicsForWeek(courseId: string, week: number): MasterTopic[] {
  return masterTopics.filter((t) => t.courseId === courseId && t.week === week);
}

/** The topic to offer after these lessons were finished in one session. */
export function topicOfferedAfter(lessonIds: string[]): MasterTopic | undefined {
  return masterTopics.find((t) => lessonIds.includes(t.offerAfter));
}

export interface TopicState {
  /** Steps finished, from 0 to 4. */
  done: number;
  total: number;
  started: boolean;
  finished: boolean;
  /** The number (1 to 4) of the step to do next. Undefined once all are done. */
  next?: number;
}

export function topicState(topic: MasterTopic, progress: Pick<Progress, 'lessonId' | 'status'>[]): TopicState {
  const rows = new Map(progress.map((p) => [p.lessonId, p.status]));
  // Steps open in order, so the first unfinished one is the next one.
  const open = topic.steps.findIndex((s) => rows.get(s.id) !== 'done');
  const total = topic.steps.length;
  const done = open === -1 ? total : open;
  return { done, total, started: topic.steps.some((s) => rows.has(s.id)), finished: done === total, next: done === total ? undefined : done + 1 };
}

/** Step n (from 1) opens once the one before it is done. Finished steps can always be opened again. */
export function isStepOpen(state: TopicState, n: number): boolean {
  return Number.isInteger(n) && n >= 1 && n <= Math.min(state.done + 1, state.total);
}

/** The whole topic, rounded up to 5 minutes: "about 30 minutes". */
export function topicMinutes(topic: MasterTopic): number {
  return Math.ceil(topic.steps.reduce((sum, s) => sum + s.minutes, 0) / 5) * 5;
}

/** One thing on the screen at a time. */
export type Frame =
  | { kind: 'turn'; screen: Extract<MasterScreen, { kind: 'build' }>; turn: number }
  | { kind: 'question'; heading: string; text?: string; replyLabel?: string; answer?: string; question: LessonQuestion }
  | { kind: 'pick' | 'fill'; screen: Extract<MasterScreen, { kind: 'prompts' }> }
  | { kind: 'ticks'; screen: Extract<MasterScreen, { kind: 'ticks' }> }
  | { kind: 'task'; screen: Extract<MasterScreen, { kind: 'task' }> }
  | { kind: 'final'; question: LessonQuestion; n: number };

export function stepFrames(step: MasterStep): Frame[] {
  const frames = step.screens.flatMap((screen): Frame[] => {
    switch (screen.kind) {
      case 'build':
        return screen.turns.map((_, turn) => ({ kind: 'turn', screen, turn }));
      case 'check':
        return [{ ...screen, kind: 'question' }];
      case 'prompts':
        return [{ kind: 'pick', screen }, { kind: 'fill', screen }];
      case 'ticks':
        return [{ kind: 'ticks', screen }];
      case 'task':
        return [{ kind: 'task', screen }];
    }
  });
  return [...frames, ...(step.final?.questions ?? []).map((question, i): Frame => ({ kind: 'final', question, n: i + 1 }))];
}

/**
 * Where to open a step again. Learners leave for their AI app in the middle of a step, and the phone may close
 * the tab, so it's the same screen however long they were away. Answers to the last check aren't kept, so that
 * part starts at its first question.
 */
export function resumeFrame(frames: Frame[], saved: number | undefined): number {
  const at = Math.min(Math.max(saved ?? 0, 0), frames.length - 1);
  return frames[at]?.kind === 'final' ? frames.findIndex((f) => f.kind === 'final') : at;
}
