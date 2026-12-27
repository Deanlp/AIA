import { useEffect, useState } from 'react';
import { CircleCheck } from 'lucide-react';
import { StepPeople } from './StepPeople.tsx';
import { useApp } from '../AppState.tsx';
import { Link } from '../router.tsx';
import { topicMinutes, topicState, type MasterTopic, type TopicState } from '../lib/masters.ts';
import s from './MasterWay.module.css';

/** How far this learner is with a topic. Null while it loads. */
export function useTopicState(topic: MasterTopic | undefined): TopicState | null {
  const { store } = useApp();
  const [state, setState] = useState<TopicState | null>(null);
  useEffect(() => {
    let live = true;
    if (topic) void store.allProgress().then((p) => live && setState(topicState(topic, p)));
    return () => {
      live = false;
    };
  }, [store, topic]);
  return state;
}

interface Props {
  topic: MasterTopic;
  /** Words above the panel. */
  intro?: string;
  /** Show it only to someone who hasn't started the topic. */
  onlyNew?: boolean;
}

/** The way in to Master this: one link, in the course's colours turned around, that says how far the learner is. */
export function MasterWay({ topic, intro, onlyNew }: Props) {
  const state = useTopicState(topic);
  if (!state || (onlyNew && state.started)) return null;
  const { done, total, started, finished, next } = state;
  return (
    <div className={s.wrap} data-testid="master-way">
      {intro && <p className="body">{intro}</p>}
      <Link href={`/master/${topic.id}`} className={s.way} data-room={topic.courseId} data-swap="true">
        <span className={s.text}>
          <span className="heading">{finished ? `${topic.title}, mastered` : started ? `Carry on: ${topic.title}` : `Master this: ${topic.title}`}</span>
          <span className="caption">{finished ? `All ${total} steps done` : started ? `Step ${next} of ${total}` : `${total} steps, about ${topicMinutes(topic)} minutes in all`}</span>
        </span>
        {finished ? <CircleCheck size={32} strokeWidth={2} aria-hidden="true" /> : <StepPeople done={done} size={52} />}
      </Link>
    </div>
  );
}
