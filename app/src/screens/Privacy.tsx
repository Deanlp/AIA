import { Screen } from '../components/Screen.tsx';
import { Button } from '../components/Button.tsx';
import { navigate } from '../router.tsx';

/** Plain-language privacy notice (POPIA). v1: nothing leaves the device. */
export function Privacy() {
  return (
    <Screen actions={<Button full onClick={() => navigate('/me')}>Back to Me</Button>}>
      <article className="stack">
        <p className="overline muted">Privacy notice</p>
        <h1 className="display-lg">Your data stays on your phone</h1>
        <p className="body-lg">
          This notice explains, in plain language, what the SMME AI Academy app keeps about you and your rights under the Protection of Personal Information Act (POPIA).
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
          On this phone only, in the browser's storage. This version of the app has no accounts and no server. Nothing you do in the app is sent to us or anyone else. There are no ads, no
          tracking cookies and no third-party analytics.
        </p>
        <p className="body-lg">
          If you type a phone number into “Save my progress”, it is not stored or sent. Accounts are coming later, and we'll update this notice and ask you first.
        </p>

        <h2 className="heading">What you type into AI apps</h2>
        <p className="body-lg">
          The “Try it” tasks happen in other apps (like ChatGPT, Claude, Gemini or Meta AI). Those apps have their own privacy rules. Never type passwords, PINs, ID numbers, bank details or OTPs into
          them.
        </p>

        <h2 className="heading">Your rights</h2>
        <p className="body-lg">
          You can see everything we keep (Me → Download my data) and delete it all at any time (Me → Delete everything). Uninstalling the app or clearing your browser data also removes it.
        </p>
        <p className="body-lg">
          If you have a concern, you can contact the Information Regulator of South Africa. TODO: add the academy's information officer contact details before launch.
        </p>
      </article>
    </Screen>
  );
}
