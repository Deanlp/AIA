/**
 * The page at the app's old address. It sends learners to the new one, and first hands over the progress
 * that this browser has saved here. It never changes or removes that progress, except when the learner
 * uses "Delete everything" at the new address. How it works: ../README.md
 */
const NEW = 'https://learn.dean-lepere.workers.dev';
const DB = 'smme-ai-academy';
const TABLES = ['settings', 'progress', 'reviews', 'sessions', 'badges'];
/** When progress was last handed over. */
const MOVED_AT = 'aia.movedAt';

const path = location.pathname + location.search + location.hash;
/** Opened from an iPhone's home screen. A saved app there has its own storage, which no other page can reach. */
const iPhoneApp = navigator.standalone === true;

const local = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* it's handed over again next time, which changes nothing */
    }
  },
};

// ---------- what's saved here ----------

/** Every row in the app's database, or null when this browser has none. Never makes a database. */
function readAll() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB);
    request.onupgradeneeded = () => request.transaction.abort();
    request.onerror = () => (request.error?.name === 'AbortError' ? resolve(null) : reject(request.error));
    request.onsuccess = () => {
      const db = request.result;
      const names = TABLES.filter((t) => db.objectStoreNames.contains(t));
      if (names.length === 0) {
        db.close();
        resolve(null);
        return;
      }
      const tx = db.transaction(names, 'readonly');
      const rows = {};
      for (const t of names) tx.objectStore(t).getAll().onsuccess = (e) => (rows[t] = e.target.result);
      tx.oncomplete = () => {
        db.close();
        resolve(rows);
      };
      tx.onabort = () => reject(tx.error);
    };
  });
}

/** What to hand over: all of it the first time, and after that only what's newer. Null when there's nothing. */
function toHandOver(rows) {
  if (!rows) return null;
  const learnerId = local.get('aia.learnerId') ?? rows.settings?.[0]?.learnerId;
  const movedAt = Number(local.get(MOVED_AT)) || 0;
  // Something deleted at the new address must not come back from here.
  const mine = (table, at) => (rows[table] ?? []).filter((r) => r.learnerId === learnerId && (at(r) ?? 0) > movedAt);
  const snapshot = {
    v: 1,
    settings: movedAt ? {} : (rows.settings?.find((s) => s.learnerId === learnerId) ?? {}),
    progress: mine('progress', (p) => p.updatedAt),
    reviews: mine('reviews', (r) => r.lastReviewedAt ?? (movedAt ? 0 : 1)),
    sessions: mine('sessions', (s) => s.lastActiveAt ?? s.endedAt ?? s.startedAt),
    badges: mine('badges', (b) => b.earnedAt),
  };
  const any = snapshot.settings.onboarded || snapshot.progress.length || snapshot.sessions.length || snapshot.badges.length;
  return any ? snapshot : null;
}

// ---------- handing it over ----------

/** Opens the new address's /move page in a new tab and gives it the progress. Resolves once it's saved there. */
function handOver(snapshot) {
  // In the tap itself, or the browser blocks the new tab.
  const tab = window.open(`${NEW}/move`, '_blank');
  return new Promise((resolve, reject) => {
    if (!tab) {
      reject(new Error('no new tab'));
      return;
    }
    let tries = 0;
    let retry;
    const end = (done, value) => {
      clearTimeout(retry);
      clearInterval(closed);
      window.removeEventListener('message', listen);
      done(value);
    };
    const listen = (e) => {
      if (e.origin !== NEW || e.source !== tab) return;
      if (e.data?.type === 'ready') {
        clearTimeout(retry);
        tab.postMessage({ type: 'move', snapshot, to: path }, NEW);
      } else if (e.data?.type === 'moved') end(resolve);
      else if (e.data?.type === 'failed') end(reject, new Error('failed'));
    };
    window.addEventListener('message', listen);
    const closed = setInterval(() => tab.closed && end(reject, new Error('closed')), 500);
    // Someone who used the new address before it had /move gets their saved copy of the app here first.
    // Opening it also fetches the update, so another try finds the page. The address must stay exactly the
    // same: with a ?query the app's service worker doesn't know the page and answers with the app again.
    const again = () => {
      if (++tries > 4) {
        end(reject, new Error('no answer'));
        return;
      }
      tab.location.replace(`${NEW}/move`);
      retry = setTimeout(again, 10_000);
    };
    retry = setTimeout(again, 6000);
  });
}

/** The old app's files. Its progress isn't in here. */
async function clearOldFiles() {
  for (const name of await caches.keys()) if (/^(workbox-precache|lessons-|previous-build|keep-old-app)/.test(name)) await caches.delete(name);
}

// ---------- what the learner sees ----------

const byId = (id) => document.getElementById(id);

function show(title, lines, actions = []) {
  byId('title').textContent = title;
  byId('lines').replaceChildren(
    ...lines.map((line) => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }),
  );
  byId('actions').replaceChildren(
    ...actions.map(([label, onClick], i) => {
      const button = document.createElement('button');
      button.className = i === 0 ? 'main' : 'quiet';
      button.textContent = label;
      button.onclick = onClick;
      return button;
    }),
  );
  byId('page').hidden = false;
  if (actions.length) byId('title').focus();
}

const goOn = () => location.replace(NEW + path);

const showNotMoved = (tryAgain) =>
  show(
    'Your progress hasn’t moved yet',
    ['It’s safe in this browser. Check your internet and try again.', 'You can also go on without it, and come back to this page later.'],
    [
      ['Try again', tryAgain],
      ['Go on without it', goOn],
    ],
  );

/** The old app stays usable for someone who can't bring their progress along (sw.js looks for this cache). */
async function keepOldApp() {
  await caches.open('keep-old-app');
  location.reload();
}

async function bring(snapshot) {
  const at = Date.now();
  const moving = handOver(snapshot);
  show('Bringing your progress along', ['This takes a few seconds.']);
  try {
    await moving;
  } catch {
    showNotMoved(() => void bring(snapshot));
    return;
  }
  local.set(MOVED_AT, String(at));
  void clearOldFiles().catch(() => undefined);
  show(
    'Your progress is at the new address',
    ['It’s open in another tab, so you can close this one.', 'If you saved the app or a link to it, save it again from there and remove the old one.'],
    [['Open the app', goOn]],
  );
}

async function run() {
  let snapshot;
  try {
    snapshot = toHandOver(await readAll());
  } catch {
    showNotMoved(() => location.reload());
    return;
  }
  if (!snapshot) {
    goOn();
    return;
  }
  if (iPhoneApp) {
    show(
      'The app has a new web address',
      ['Your progress is saved in this app on your home screen, and an iPhone can’t pass it on. You can keep using this app with the lessons that are saved on it.'],
      [
        ['Keep using this app', () => void keepOldApp()],
        ['Start at the new address', goOn],
      ],
    );
    return;
  }
  const lessons = snapshot.progress.filter((p) => p.status === 'done').length;
  show(
    'The app has a new web address',
    [
      lessons > 1
        ? `Your ${lessons} finished lessons and your badges are saved in this browser. Bring them along, and carry on where you stopped.`
        : 'Your progress is saved in this browser. Bring it along, and carry on where you stopped.',
    ],
    [
      ['Bring my progress', () => void bring(snapshot)],
      ['Go on without it', goOn],
    ],
  );
}

/** "Delete everything" at the new address comes by here, to remove the copy too. Only once the progress has moved. */
async function deleteCopy() {
  if (local.get(MOVED_AT)) {
    await new Promise((resolve) => {
      const request = indexedDB.deleteDatabase(DB);
      request.onsuccess = request.onerror = request.onblocked = resolve;
    });
    localStorage.clear();
    await clearOldFiles().catch(() => undefined);
  }
  location.replace(`${NEW}/`);
}

if (location.search === '?delete-copy') void deleteCopy();
else void run();
