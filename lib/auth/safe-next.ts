/** Only ever send people to a path on this site after sign-in. */
export function safeNext(value: string | null, fallback = "/"): string {
  return value && /^\/(?![/\\])/.test(value) ? value : fallback;
}
