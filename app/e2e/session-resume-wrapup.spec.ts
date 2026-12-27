import { expect, test } from '@playwright/test';
import { onboard, readTable } from './helpers.ts';

for (const { courseComplete, blocksPlanned } of [
  { courseComplete: false, blocksPlanned: 1 },
  { courseComplete: true, blocksPlanned: 1 },
  { courseComplete: true, blocksPlanned: 2 },
]) {
  test(`resumed wrap-up: courseComplete=${courseComplete}, blocksPlanned=${blocksPlanned}`, async ({ page }) => {
    await onboard(page);
    const lessons = await page.evaluate(async () => {
      const weeks = await Promise.all(Array.from({ length: 2 }, async (_, i) => {
        const res = await fetch(`/lessons/beginner-ai/week-${i + 1}.json`);
        if (!res.ok) throw new Error(`Could not load week ${i + 1}`);
        return res.json() as Promise<{ lessons: { id: string; title: string }[] }>;
      }));
      return weeks.flatMap((week) => week.lessons);
    });
    expect(lessons.length).toBeGreaterThan(1);
    const ids = (courseComplete ? lessons : lessons.slice(0, 1)).map((lesson) => lesson.id);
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
    await expect(page.getByRole('heading', { name: 'Well done' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Done for now' })).toBeVisible();
    // A finished AI Basics carries on in AI for Everyday Life, the course for this learner's goal.
    await expect(page.getByRole('button', { name: courseComplete ? 'Next course' : 'Next lesson' })).toBeVisible();
    if (courseComplete) {
      await expect(page.getByText('Next course: AI for Everyday Life')).toBeVisible();
    } else {
      await expect(page.getByText('Up next', { exact: false })).toBeVisible();
      await expect(page.getByText(lessons[1]!.title, { exact: true })).toBeVisible();
    }
    const sessions = await readTable<{ id: string; blocksDone: number; ended?: string }>(page, 'sessions');
    expect(sessions.find((row) => row.id === 'resume-wrapup')).toMatchObject({ blocksDone: 1, ended: 'finished' });
    const progress = await readTable<{ status: string }>(page, 'progress');
    expect(progress.filter((row) => row.status === 'done')).toHaveLength(ids.length);
  });
}
