// Sends email through Resend (https://resend.com), used for password resets.
//
// Needs two settings in Cloudflare (Settings → Variables and Secrets):
//   RESEND_API_KEY — secret, from the Resend dashboard
//   MAIL_FROM      — the sender, e.g. "Life AI Academy <hello@yourdomain.co.za>".
//                    The domain must be verified in Resend first.
// Without them, canSendMail() is false and the site falls back to "email us".

export function canSendMail(env) {
  return Boolean(env.RESEND_API_KEY && env.MAIL_FROM);
}

// Returns true when Resend accepted the message.
export async function sendMail(env, { to, subject, text }) {
  if (!canSendMail(env)) return false;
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
