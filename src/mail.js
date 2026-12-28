// Sends email through Resend (https://resend.com): password resets, sign-in
// links and "confirm your email address" links.
//
// Needs two settings in Cloudflare (Settings → Variables and Secrets):
//   RESEND_API_KEY — secret, from the Resend dashboard
//   MAIL_FROM      — the sender, e.g. "Life withAI Academy <hello@mail.yourdomain.co.za>".
//                    The domain must be verified in Resend first.
// Without them, canSendMail() is false: the site keeps email + password (or
// email + promo code) sign-in, and the forgotten-password page says "email us".
//
// Local testing (npx wrangler dev): put DEV_MAIL="1" in .dev.vars. Emails are
// then written to the terminal instead of sent, and the link shows on the
// page. This only works on localhost; on the live site DEV_MAIL does nothing.
// (DEV_SHOW_RESET_LINK, the older name, works the same way.)

function isLocal(request) {
  if (!request) return false;
  const host = new URL(request.url).hostname;
  return host === "localhost" || host === "127.0.0.1";
}

// True when emails are written to the terminal instead of sent.
export function devMail(env, request) {
  return Boolean(env && (env.DEV_MAIL || env.DEV_SHOW_RESET_LINK) && isLocal(request));
}

export function canSendMail(env, request) {
  return Boolean(env && ((env.RESEND_API_KEY && env.MAIL_FROM) || devMail(env, request)));
}

// Returns true when Resend accepted the message.
export async function sendMail(env, request, { to, subject, text }) {
  if (devMail(env, request)) {
    console.log(`\n--- Email (not sent: DEV_MAIL) ---\nTo: ${to}\nSubject: ${subject}\n\n${text}\n---\n`);
    return true;
  }
  if (!canSendMail(env, request)) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, text }),
    });
    if (!res.ok) console.error("Resend refused the email", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("Couldn't reach Resend", err && err.message);
    return false;
  }
}
