import type { ThemeChoice } from './types.ts';

const KEY = 'aia.theme';

export function resolveTheme(choice: ThemeChoice): 'light' | 'dark' {
  if (choice !== 'system') return choice;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(choice: ThemeChoice): void {
  document.documentElement.dataset.theme = resolveTheme(choice);
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', resolveTheme(choice) === 'dark' ? '#1c1a17' : '#fbf6ee');
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* ignore */
  }
}

/** Follow the OS while the choice is "system". */
export function watchSystemTheme(getChoice: () => ThemeChoice): () => void {
  const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
  if (!mq) return () => {};
  const onChange = () => {
    if (getChoice() === 'system') applyTheme('system');
  };
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}
