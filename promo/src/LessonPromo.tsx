import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { fonts, highlight, paper, room } from './theme.ts';
import { sceneFrames, type PromoProps } from './schema.ts';
import './fonts.ts';

/** Renders **bold** in semibold. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith('**') ? (
          <span key={i} style={{ fontWeight: 600 }}>
            {part.slice(2, -2)}
          </span>
        ) : (
          <span key={i}>{part.replace(/\*/g, '')}</span>
        ),
      )}
    </>
  );
}

/** Slow eased rise in (nothing bounces), fade out at the end of the scene. */
function useEnterExit(duration: number, delay = 0) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 200 }, durationInFrames: 15 });
  const out = interpolate(frame, [duration - 8, duration], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return { opacity: Math.min(s, 1) * out, translateY: (1 - s) * 60 };
}

function Card({ children, bg = paper.bg, color = paper.ink, duration }: { children: ReactNode; bg?: string; color?: string; duration: number }) {
  const { opacity, translateY } = useEnterExit(duration);
  const style: CSSProperties = {
    background: bg,
    color,
    borderRadius: 44,
    boxShadow: '0 40px 80px -40px rgba(0,0,0,0.55)',
    padding: '64px 64px',
    opacity,
    transform: `translateY(${translateY}px)`,
  };
  return <div style={style}>{children}</div>;
}

function Overline({ children, color }: { children: ReactNode; color: string }) {
  return <div style={{ font: `600 30px/40px ${fonts.sans}`, letterSpacing: '0.1em', textTransform: 'uppercase', color }}>{children}</div>;
}

function Rule({ color }: { color: string }) {
  return <div style={{ width: 160, height: 5, background: color }} />;
}

function Frame({ children }: { children: ReactNode }) {
  // Keep text inside the safe zone for WhatsApp status, Reels and TikTok overlays.
  return <AbsoluteFill style={{ padding: '300px 80px 380px', justifyContent: 'center', gap: 48 }}>{children}</AbsoluteFill>;
}

function Hook({ p, d }: { p: PromoProps; d: number }) {
  const { opacity, translateY } = useEnterExit(d);
  const r = room(p.courseId);
  return (
    <Frame>
      <div style={{ opacity, transform: `translateY(${translateY}px)`, display: 'grid', gap: 40 }}>
        <Overline color={r.ink}>
          {p.course} · {p.theme}
        </Overline>
        <div style={{ font: `500 80px/96px ${fonts.serif}`, color: r.ink }}>{p.hook}</div>
        <Rule color={r.ink} />
      </div>
    </Frame>
  );
}

function Teach({ p, d }: { p: PromoProps; d: number }) {
  return (
    <Frame>
      <Card duration={d}>
        <Overline color={paper.muted}>{`${p.minutes} min · Lesson ${p.n} of 8`}</Overline>
        <div style={{ font: `600 64px/72px ${fonts.serif}`, margin: '24px 0 36px' }}>{p.title}</div>
        <div style={{ borderTop: `4px dashed ${paper.line}`, paddingTop: 40, font: `400 52px/78px ${fonts.serif}` }}>
          <Rich text={p.teach} />
        </div>
      </Card>
    </Frame>
  );
}

function Recap({ p, d }: { p: PromoProps; d: number }) {
  return (
    <Frame>
      <Card duration={d} bg={highlight.bg} color={highlight.ink}>
        <Overline color={highlight.ink}>The takeaway</Overline>
        <div style={{ font: `italic 500 66px/82px ${fonts.serif}`, marginTop: 28 }}>{p.recap}</div>
      </Card>
    </Frame>
  );
}

function Cta({ p, d }: { p: PromoProps; d: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = room(p.courseId);
  const { opacity, translateY } = useEnterExit(d + 20); // stays to the last frame
  const press = spring({ frame: frame - 30, fps, config: { damping: 200 } });
  const squish = interpolate(press, [0, 0.5, 1], [0, 1, 0]) * 8;
  return (
    <Frame>
      <div style={{ opacity, transform: `translateY(${translateY}px)`, display: 'grid', gap: 40, textAlign: 'center', justifyItems: 'center' }}>
        <Overline color={r.ink}>{p.brand}</Overline>
        <div style={{ font: `600 92px/100px ${fonts.serif}`, color: r.ink }}>{p.ctaTitle}</div>
        <Rule color={r.ink} />
        <div style={{ font: `italic 400 50px/66px ${fonts.serif}`, color: r.ink }}>{p.ctaLine}</div>
        <div
          style={{
            marginTop: 24,
            background: r.ink,
            color: r.onInk,
            borderRadius: 999,
            padding: '36px 72px',
            font: `600 46px/56px ${fonts.sans}`,
            transform: `translateY(${squish}px)`,
          }}
        >
          {p.url}
        </div>
      </div>
    </Frame>
  );
}

/** Tick marks, like the app: one per scene, the current one taller. */
function Progress({ ink, bounds }: { ink: string; bounds: number[] }) {
  const frame = useCurrentFrame();
  const scene = bounds.filter((b) => frame >= b).length - 1;
  return (
    <div style={{ position: 'absolute', top: 160, left: 80, right: 80, display: 'flex', gap: 16, alignItems: 'flex-end', height: 36 }}>
      {bounds.map((_, i) => (
        <div key={i} style={{ flex: 1, height: i === scene ? 36 : 14, borderRadius: 6, background: ink, opacity: i <= scene ? 1 : 0.3 }} />
      ))}
    </div>
  );
}

export function LessonPromo(p: PromoProps) {
  const f = sceneFrames(p);
  const r = room(p.courseId);
  const bounds = [0, f.hook, f.hook + f.teach, f.hook + f.teach + f.recap];
  let at = 0;
  const seq = (len: number, node: ReactNode, name: string) => {
    const from = at;
    at += len;
    return (
      <Sequence from={from} durationInFrames={len} name={name}>
        {node}
      </Sequence>
    );
  };
  return (
    <AbsoluteFill style={{ background: r.bg, fontFamily: fonts.serif }}>
      <Progress ink={r.ink} bounds={bounds} />
      {seq(f.hook, <Hook p={p} d={f.hook} />, 'Hook')}
      {seq(f.teach, <Teach p={p} d={f.teach} />, 'Teach')}
      {seq(f.recap, <Recap p={p} d={f.recap} />, 'Recap')}
      {seq(f.cta, <Cta p={p} d={f.cta} />, 'CTA')}
    </AbsoluteFill>
  );
}
