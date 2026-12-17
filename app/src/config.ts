/** App-wide configuration. Change these before launch. */
export const config = {
  appName: 'Lesson a Day',
  /** WhatsApp community invite link (no in-app chat). TODO: replace with the real invite. */
  whatsappCommunityUrl: 'https://chat.whatsapp.com/your-community-invite',
  /** Where a "rate us" tap goes. TODO: Play Store listing once the app is packaged. */
  ratingUrl: 'https://play.google.com/store/search?q=Lesson%20a%20Day',
  /** Referral link: a friend gets week 1 free. Accounts/backend will honour the code later. */
  referralPath: '/?gift=week1',
} as const;
