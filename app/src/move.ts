import { answerMove, OLD_ORIGIN, pathInApp } from './lib/moveProgress.ts';
import { getStore } from './lib/progressStore.ts';

/**
 * /move: takes in progress from the app's old address (old-address/). That page opens this one in a tab of
 * its own and hands the progress over inside the browser. Nothing goes to a server or into a link.
 * A hidden frame would be quieter, but Safari gives a frame its own storage, so the app would never see it.
 */
const from = window.opener as Window | null;

if (!from) {
  location.replace('/');
} else {
  window.addEventListener('message', (e: MessageEvent<{ to?: unknown } | null>) => {
    if (e.origin !== OLD_ORIGIN || e.source !== from) return;
    void answerMove(getStore(), e.data).then((answer) => {
      if (!answer) return;
      from.postMessage(answer, OLD_ORIGIN);
      if (answer.type === 'moved') location.replace(pathInApp(e.data?.to));
    });
  });
  from.postMessage({ type: 'ready' }, OLD_ORIGIN);
}
