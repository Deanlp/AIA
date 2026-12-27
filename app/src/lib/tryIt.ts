/**
 * Some "Try it now" tasks only ask the learner to think or notice something, like the first lesson's.
 * They don't earn the First try badge ("I tried it for real").
 */
export function isOnlyThinking(tryIt: string): boolean {
  return /^(Think of|Name|Notice|Choose|When|Next time)\b/.test(tryIt) && !/\bask AI\b/i.test(tryIt);
}
