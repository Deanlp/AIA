import { expect, test } from '@playwright/test';
import { onboard, readTable } from './helpers.ts';

for (const { courseComplete, blocksPlanned } of [
  { courseComplete: false, blocksPlanned: 1 },
  { courseComplete: true, blocksPlanned: 1 },
  { courseComplete: true, blocksPlanned: 2 },
]) {
  test(`resumed wrap-up: courseComplete=${courseComplete}, blocksPlanned=${blocksPlanned}`, async ({ page }) => {
    await onboard(page);
    const ids = courseComplete
      ? await page.evaluate(async () => {
          const weeks = await Promise.all(Array.from({ length: 6 }, (_, i) =>
            fetch(`/lessons/beginner-ai/week-${i + 1}.json`).then((res) => res.json() as Promise<{ lessons: { id: string }[] }>)));
          return weeks.flatMap((week) => week.lessons.map((lesson) => lesson.id));
        })
      : ['w1-l1'];
    await page.evaluate(({ lessonIds, blocksPlanned }) => new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('smme-ai-academy');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const learnerId = localStorage.getItem('aia.learnerId')!;
        const at = Date.now();
        const tx = db.transaction(['progress', 'sessions'], 'readwrite');
        for (const lessonId of lessonIds) tx.objectStore('progress').put({ learnerId, lessonId, status: 'done', lastScreen: 5, updatedAt: at });
        tx.objectStore('sessions').put({ id: 'resume-wrapup', learnerId, startedAt: at, lastActiveAt: at, courseId: 'beginner-ai', lengthChoice: 'quick', blocksPlanned, blocksDone: 1 });
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => reject(tx.error);
      };
    }), { lessonIds: ids, blocksPlanned });
    await page.goto('/session');
    await expect(page.getByText('Session done')).toBeVisible();
    await expect(page.getByRole('button', { name: /Done for now|Save my progress/ })).toBeVisible();
    await expect(page.getByText('Course complete! You might enjoy next')).toHaveCount(courseComplete ? 1 : 0);
    await expect(page.getByText('Next time', { exact: false })).toHaveCount(courseComplete ? 0 : 1);
    const sessions = await readTable<{ id: string; blocksDone: number; ended?: string }>(page, 'sessions');
    expect(sessions.find((row) => row.id === 'resume-wrapup')).toMatchObject({ blocksDone: 1, ended: 'finished' });
    const progress = await readTable<{ status: string }>(page, 'progress');
    expect(progress.filter((row) => row.status === 'done')).toHaveLength(ids.length);
  });
}
