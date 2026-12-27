/** App-wide configuration. Change these before launch. */
export const config = {
  appName: 'Lesson a Day',
  /** How long learning takes, in share pictures, messages and invites. */
  dailyTime: 'a few minutes a day',
  /** WhatsApp community invite link (no in-app chat). While this is empty, the app hides the button. */
  whatsappCommunityUrl: '' as string,
  /** The app's own store listing. While this is empty, the app never asks for a rating. */
  ratingUrl: '' as string,
  /** Referral link: a friend gets week 1 free. Accounts/backend will honour the code later. */
  referralPath: '/?gift=week1',
} as const;
