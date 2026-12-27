import { useEffect, useState } from 'react';
import { useApp } from '../AppState.tsx';
import { Button } from '../components/Button.tsx';
import { computeMetrics, type Metrics } from '../lib/metrics.ts';
import { minutesLearned } from '../lib/learningTime.ts';
import { HOUR_MS, now, setTimeOffset } from '../lib/time.ts';

const fmt = (v: number | null, unit = '%') => (v === null ? '–' : `${v}${unit}`);

/** Hidden local metrics. Nothing is sent off the device. */
export function DevMetrics() {
  const { store } = useApp();
  const [m, setM] = useState<(Metrics & { minutes: number }) | null>(null);
  useEffect(() => {
    void (async () => setM({ ...computeMetrics(await store.allSessions(), await store.allReviews(), now()), minutes: minutesLearned(await store.allProgress(), now()) }))();
  }, [store]);
  if (!m) return null;
  const rows: [string, string][] = [
    ['Sessions started', String(m.sessionsStarted)],
    ['Session completion rate (finished or stopped at a boundary)', fmt(m.completionRate)],
    ['Ended at a block boundary', String(m.endedAtBoundary)],
    ['Finished every block', String(m.finishedAllBlocks)],
    ['Interrupted', String(m.interrupted)],
    ['Resumed within 24 hours', String(m.resumedWithin24h)],
    ['Resume rate within 24 hours', fmt(m.resumeRate)],
    ['7-day review accuracy', `${fmt(m.reviewAccuracy7d)} (${m.reviewsAnswered7d} answered)`],
    ['Minutes of lessons finished, last 7 days', String(m.minutes)],
  ];
  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: 16, display: 'grid', gap: 24 }} data-dev="true">
      <h1 className="display-lg">Local metrics</h1>
      <p className="caption">Computed on this device. Nothing is sent anywhere.</p>
      <table className="body" style={{ borderCollapse: 'collapse' }}>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} style={{ borderBottom: '2px solid var(--line)' }}>
              <th scope="row" style={{ textAlign: 'left', padding: '8px 8px 8px 0', fontWeight: 600 }}>
                {k}
              </th>
              <td style={{ padding: 8, textAlign: 'right' }}>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 className="heading">Time travel (testing)</h2>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={() => (setTimeOffset(25 * HOUR_MS), location.reload())}>
          Jump 25 hours
        </Button>
        <Button variant="secondary" onClick={() => (setTimeOffset(0), location.reload())}>
          Back to now
        </Button>
      </div>
    </main>
  );
}
