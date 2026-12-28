import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { navigate } from '../router.tsx';

/** Plain-language privacy notice (POPIA). Nothing leaves the device unless the learner signs in or uses buddy mode. */
export function Privacy() {
  return (
    <Screen actions={<Button full onClick={() => navigate('/me')}>Back to Me</Button>}>
      <article className="stack">
        <h1 className="display-lg">Privacy notice</h1>
        <p className="heading">Your data stays on your phone unless you sign in</p>
        <p className="body-lg">
          This notice explains, in plain language, what the Life withAI Academy app keeps about you and your rights under the Protection of Personal Information Act (POPIA).
        </p>

        <h2 className="heading">What we keep</h2>
        <p className="body-lg">Only what the app needs to teach you:</p>
        <ul className="body-lg">
          <li>your first name, if you chose to give it</li>
          <li>your answers to the setup questions (your goal, how much you’ve used AI, session length and theme) and how you said it’s going</li>
          <li>which lessons you’ve done or said you already know, where you stopped, and your quiz results for reviews</li>
          <li>when your sessions started and ended, and the badges you’ve earned</li>
        </ul>

        <h2 className="heading">Where it’s kept</h2>
        <p className="body-lg">
          Your learning data is kept in this browser on this device. You don’t need an account. If you choose to sign in, or to learn with a buddy, some of it is also kept on Life withAI Academy’s server, as explained below. There are no ads, tracking cookies or third-party analytics.
        </p>
        <p className="body-lg">
          If you don’t sign in, your progress and badges can be lost if you clear your browser data or lose or change your phone. A downloaded copy of your data cannot be restored in the app.
        </p>

        <h2 className="heading">If you sign in</h2>
        <p className="body-lg">
          Signing in is optional. It saves your progress to an account, so you can keep it if you change phones and learn on more than one device. When you sign in, Life withAI Academy keeps these on its server (Cloudflare):
        </p>
        <ul className="body-lg">
          <li>your email address, and your first name if you gave one or your Google account shares it</li>
          <li>if you use Google, Google’s ID for your account (not your Google password)</li>
          <li>a copy of the learning data listed above (except your theme), combined from every phone you sign in on</li>
          <li>a sign-in cookie, used only to keep you signed in on that phone</li>
        </ul>
        <p className="body-lg">
          To send a sign-in code by email we use Resend, an email service. If you choose “Continue with Google”, Google tells us your email address and name and that you signed in; Google's own privacy policy applies to your Google account.
        </p>
        <p className="body-lg">
          Sign out in Me → My account. Your progress stays on that phone. Me → Delete everything deletes your account and the progress saved to it, as well as the data on that phone.
        </p>

        <h2 className="heading">If you learn with a buddy</h2>
        <p className="body-lg">
          Buddy mode is optional. Only when you invite a friend or accept an invite, Life withAI Academy keeps these on its server (Cloudflare), so the two of you can see each other’s days:
        </p>
        <ul className="body-lg">
          <li>the first name you give</li>
          <li>the dates you finished a session or a lesson, for the last 60 days</li>
          <li>a random code that links your phone to your buddy (not your phone number or email)</li>
        </ul>
        <p className="body-lg">
          Your buddy sees your first name and whether you learned on each day. They don’t see your lessons, answers, badges or anything else. Tap “Stop learning together” in Rewards to end it, or Me → Delete everything to remove your buddy data from the server too.
        </p>

        <h2 className="heading">What you type into AI apps</h2>
        <p className="body-lg">
          The “Try it” tasks happen in other apps (like ChatGPT, Claude, Gemini or Meta AI). Those apps have their own privacy rules. Never type passwords, PINs, ID numbers, bank details or OTPs into
          them.
        </p>

        <h2 className="heading">Your rights</h2>
        <p className="body-lg">
          You can see everything we keep (Me → Download my data) and delete it all at any time (Me → Delete everything), including your account if you signed in and the copy at the app’s old web address if your progress came from there. Clearing your browser data removes what’s on the phone, but not your account. Removing the app may also remove its data, depending on your device and browser.
        </p>
        <p className="body-lg">
          If you have a concern, you can contact the Information Regulator of South Africa.
        </p>
      </article>
    </Screen>
  );
}
