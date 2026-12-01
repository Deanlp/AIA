import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

// Same self-hosted variable fonts as the app.
export const fontsReady = Promise.all([
  loadFont({ family: 'Newsreader', url: staticFile('fonts/newsreader.woff2'), weight: '200 800' }),
  loadFont({ family: 'Newsreader', url: staticFile('fonts/newsreader-italic.woff2'), weight: '200 800', style: 'italic' }),
  loadFont({ family: 'Instrument Sans', url: staticFile('fonts/instrument-sans.woff2'), weight: '400 700' }),
]);
