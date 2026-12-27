const MIN_WORDS = 6;
/** Words before the colon that hand over a prompt: "Ask:", "Prompt:", "Then ask for the other side:". */
const ASKS = /\b(ask|prompt|follow up|your question)\b/i;
/** Other lead-ins the lessons use for a prompt. */
const LEADS = /^(clear|after|example|say what you need|then mix and match|describe what you want clearly|leave \[gaps\].*|.*\bvoice (mode|request)|.*say what's wrong|AI can still help you prepare|copy this note\b.*)$/i;
/** The label on an example of what not to write. */
const BAD = /\bbad prompt$/i;
/** Teaching labels inside the 4-part example, not part of the prompt. */
const LABELS = /\s\((who|what|context|format)\)/g;

/**
 * Finds the example prompts in a lesson screen, so the learner can copy them into an AI app.
 * Only quotes after a colon count, and only when the words before the colon hand over a prompt.
 * Scam messages, bad examples ("Bad prompt:") and things to say to people are left out.
 */
export function findPrompts(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/:\s*“([^”]+)”/g)) {
    const prompt = m[1]!.replace(/\*/g, '').replace(LABELS, '').trim();
    if (prompt.split(/\s+/).length < MIN_WORDS) continue;
    // Back to the end of the previous sentence, quote or "Step 1:".
    const lead = text.slice(0, m.index).split(/[.!?”]\s+|:\s+|\n/).pop()!.trim();
    if (/\btip$/i.test(lead) || BAD.test(lead)) continue;
    if (ASKS.test(lead) || LEADS.test(lead)) out.push(prompt);
  }
  return out;
}
