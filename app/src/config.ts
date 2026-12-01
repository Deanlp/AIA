/** App-wide configuration. Change these before launch. */
export const config = {
  appName: 'SMME AI Academy',
  /** WhatsApp community invite link (no in-app chat). TODO: replace with the real invite. */
  whatsappCommunityUrl: 'https://chat.whatsapp.com/your-community-invite',
  /** Where a "rate us" tap goes. TODO: Play Store listing once the app is packaged. */
  ratingUrl: 'https://play.google.com/store/search?q=SMME%20AI%20Academy',
  /** Referral link: a friend gets week 1 free. Accounts/backend will honour the code later. */
  referralPath: '/?gift=week1',
  features: {
    /** "Save my progress" sign-up is a stub in v1: it shows a fake success and stores nothing. */
    signupStub: true,
  },
} as const;
