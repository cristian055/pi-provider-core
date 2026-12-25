/**
 * Lazy host resolution (#14, unit 03-dependencias-host).
 *
 * The peer packages (`@earendil-works/pi-coding-agent`, `@earendil-works/pi-ai`)
 * stay declared as optional peers, which is only honest when no module resolves
 * them at module evaluation. Importing the package must be host-free: the host
 * specifier resolves inside a function call, never at import time, so a
 * consumer without mounted peers can load the package and call the parts that
 * do not need a host.
 *
 * One owner for the loader: every module that reads `getAgentDir()` or a
 * pi-coding-agent/pi-ai version asks here instead of importing the host value
 * statically.
 */

/** The pi coding-agent surface this package reads lazily. */
export interface PiCodingAgentHost {
  getAgentDir(): string;
  readStoredCredential(provider: string): unknown;
  VERSION: string;
}

async function importHost<T>(specifier: string): Promise<T> {
  return (await import(specifier)) as T;
}

/**
 * Resolve pi's agent config directory at call time.
 *
 * `--agent-dir` (and `PI_CODING_AGENT_DIR`) is applied by pi after every
 * module has loaded, so the value must never be cached at module scope — the
 * host function itself reads the env on every call.
 */
export async function getAgentDir(): Promise<string> {
  const host = await importHost<PiCodingAgentHost>(
    "@earendil-works/pi-coding-agent",
  );
  return host.getAgentDir();
}

/** Read a stored credential (auth.json) at call time. */
export async function readStoredCredential(provider: string): Promise<unknown> {
  const host = await importHost<PiCodingAgentHost>(
    "@earendil-works/pi-coding-agent",
  );
  return host.readStoredCredential(provider);
}

/** The installed pi coding-agent version, read at call time. */
export async function piCodingAgentVersion(): Promise<string> {
  const host = await importHost<PiCodingAgentHost>(
    "@earendil-works/pi-coding-agent",
  );
  return host.VERSION;
}

/** The installed pi-ai version, read at call time. */
export async function piAiVersion(): Promise<string> {
  const host = await importHost<{ PI_AI_VERSION: string }>(
    "@earendil-works/pi-ai",
  );
  return host.PI_AI_VERSION;
}
