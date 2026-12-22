/**
 * The one base-URL resolution for every provider surface (chat, models,
 * usage, tools): `<PREFIX>_BASE_URL` read live through the profile (with the
 * generic `PI_CORE_BASE_URL` core alias), defaulted to the profile's
 * documented inference endpoint, and validated once here so no surface can
 * bypass the transport rule — the Bearer key never travels over plain http
 * except to a loopback host, which local test servers need.
 *
 * The provider package may pass an explicit raw value; every consumer reads
 * the same value this validator approved.
 */

import { activeProfile, envCandidates, resolveEnv } from "./profile.ts";

/** Documented provider inference base (from the active profile). */
export const DEFAULT_BASE_URL = () => activeProfile().defaultBaseUrl;
export const BASE_URL_ENV_SUFFIX = "BASE_URL";

/** The documented env var name for a family — first candidate wins (the provider's historical name). */
export function envFamilyName(suffix: string): string {
  const [first] = envCandidates(suffix);
  return first ?? suffix;
}

function isLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return (
    host === "localhost" ||
    host === "::1" ||
    /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)
  );
}

/**
 * Resolve and validate the base URL for a provider surface. Throws on an
 * invalid URL and on a non-loopback plain-http host — loudly, at config time.
 */
export function resolveValidatedBaseUrl(
  raw = resolveEnv(BASE_URL_ENV_SUFFIX)?.trim() || DEFAULT_BASE_URL(),
): string {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(
      `${activeProfile().envPrefix}_BASE_URL is not a valid URL: "${raw}"`,
    );
  }
  if (
    url.protocol !== "https:" &&
    !(url.protocol === "http:" && isLoopbackHost(url.hostname))
  ) {
    throw new Error(
      `${envFamilyName(BASE_URL_ENV_SUFFIX)} must use https:// — plain http:// is only accepted for a loopback host (localhost, 127.0.0.1, ::1); got "${raw}"`,
    );
  }
  return url.toString().replace(/\/+$/, "");
}
