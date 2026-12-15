import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { navigate } from '../router.tsx';

/** Plain-language privacy notice (POPIA). Nothing leaves the device unless the learner uses buddy mode. */
export function Privacy() {
  return (
    <Screen actions={<Button full onClick={() => navigate('/me')}>Back to Me</Button>}>
      <article className="stack">
        <p className="overline muted">Privacy notice</p>
        <h1 className="display-lg">Your data stays on your phone</h1>
        <p className="body-lg">
          This notice explains, in plain language, what the BetterGetter app keeps about you and your rights under the Protection of Personal Information Act (POPIA).
        </p>

        <h2 className="heading">What we keep</h2>
        <p className="body-lg">Only what the app needs to teach you:</p>
        <ul className="body-lg">
          <li>your first name, if you chose to give it</li>
          <li>your answers to the setup questions (your goal, how you feel about AI, session length, reminder time and theme)</li>
          <li>which lessons you've done, where you stopped, and your quiz results for reviews</li>
          <li>when your sessions started and ended, and the badges you've earned</li>
        </ul>

        <h2 className="heading">Where it's kept</h2>
        <p className="body-lg">
          Your learning data is kept in this browser on this device. This version has no accounts or progress sync. The only exception is buddy mode, below. There are no ads, tracking cookies or third-party analytics.
        </p>
        <p className="body-lg">
          Your progress and badges can be lost if you clear your browser data or lose or change your phone. A downloaded copy of your data cannot be restored in the app.
        </p>

        <h2 className="heading">If you learn with a buddy</h2>
        <p className="body-lg">
          Buddy mode is optional. Only when you invite a friend or accept an invite, BetterGetter keeps these on its server (Cloudflare), so the two of you can see each other's days:
        </p>
        <ul className="body-lg">
          <li>the first name you give</li>
          <li>the dates you finished a session, for the last 60 days</li>
          <li>a random code that links your phone to your buddy (not your phone number or email)</li>
        </ul>
        <p className="body-lg">
          Your buddy sees your first name and whether you learned on each day. They don't see your lessons, answers, badges or anything else. Tap “Stop learning together” in Rewards to end it, or Me → Delete everything to remove your buddy data from the server too.
        </p>

        <h2 className="heading">What you type into AI apps</h2>
        <p className="body-lg">
          The “Try it” tasks happen in other apps (like ChatGPT, Claude, Gemini or Meta AI). Those apps have their own privacy rules. Never type passwords, PINs, ID numbers, bank details or OTPs into
          them.
        </p>

        <h2 className="heading">Your rights</h2>
        <p className="body-lg">
          You can see everything we keep (Me → Download my data) and delete it all at any time (Me → Delete everything). Clearing your browser data removes it. Removing the app may also remove its data, depending on your device and browser.
        </p>
        <p className="body-lg">
          If you have a concern, you can contact the Information Regulator of South Africa. TODO: add the academy's information officer contact details before launch.
        </p>
      </article>
    </Screen>
  );
}
