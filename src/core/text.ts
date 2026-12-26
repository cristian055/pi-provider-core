/**
 * Text helpers for the profile-derived core messages.
 *
 * The core's texts name the active provider (`activeProfile().name`), never a
 * vendor literal. A message needs the article the name takes — "the <name>
 * gateway" but "the Acme gateway" — so the article helper keeps a provider's
 * own phrasing grammatical without the message being rewritten per provider.
 */

import { activeProfile } from "./profile.ts";

/**
 * The provider name with the article it takes: a vowel-initial name reads
 * "an Acme", everything else "a Beta".
 */
export function providerNameArticle(
  name: string = activeProfile().name,
): string {
  return /^[aeiou]/i.test(name) ? `an ${name}` : `a ${name}`;
}

/** The provider name as a sentence subject: `activeProfile().name`. */
export function providerName(): string {
  return activeProfile().name;
}
