export interface LessonProblem {
  title: string;
  body: string;
  /** Trying again can help: the phone has a connection, so the lesson should have opened. */
  retry: boolean;
}

/**
 * What to say when a lesson doesn't open. "Connect to the internet" is only true for a phone
 * that is offline. A phone can also say it's online with no working internet, so the online
 * words still have to be true then.
 */
export function lessonProblem(msg: string, online: boolean): LessonProblem {
  return online
    ? { title: 'This lesson didn’t open', body: 'We couldn’t load it just now. Check your internet connection, then try again.', retry: true }
    : { title: 'This lesson isn’t on your phone yet', body: `${msg} Connect to the internet once and it will download.`, retry: false };
}
