import { Composition, Folder } from 'remotion';
import { LessonPromo } from './LessonPromo.tsx';
import { FPS, promoSchema, totalFrames, type PromoProps } from './schema.ts';
import lessons from './lessons.generated.json';
import config from '../promo.config.json';

/** One 1080x1920 composition per ready lesson: promo-w1-l1, promo-w1-l2, ... */
export function Root() {
  return (
    <>
      {[...new Set(lessons.map((l) => l.courseId))].map((cid) => (
        <Folder key={cid} name={cid}>
          {lessons.filter((l) => l.courseId === cid).map((l) => {
        const props: PromoProps = { ...l, ...config };
        return (
          <Composition
            key={l.id}
            id={`promo-${l.id}`}
            component={LessonPromo}
            schema={promoSchema}
            defaultProps={props}
            width={1080}
            height={1920}
            fps={FPS}
            durationInFrames={totalFrames(props)}
            calculateMetadata={({ props: p }) => ({ durationInFrames: totalFrames(p) })}
          />
        );
          })}
        </Folder>
      ))}
    </>
  );
}
