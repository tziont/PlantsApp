/** Where a user lands after signing in with nothing else requested. */
export const DEFAULT_SIGNED_IN_PATH = "/controllers";

/**
 * Sanitises the `?next=` value the proxy attaches when it bounces an
 * unauthenticated visitor.
 *
 * The value reaches us through the URL, so a crafted link could otherwise turn
 * the login form into an open redirect — the user signs in for real and is then
 * handed to an attacker's page still trusting the site they started on. Only a
 * path on this origin is allowed through; anything else falls back.
 */
export function sanitizeNextPath(value: string | string[] | undefined): string {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return DEFAULT_SIGNED_IN_PATH;
  }

  // `//host` is protocol-relative and `/\host` is normalised to it by browsers,
  // so both leave the origin despite the leading slash. Control characters are
  // rejected too: the URL parser strips tab/CR/LF, so `/\t/host` becomes
  // `//host` only *after* a string check like the one above has passed.
  if (
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(value)
  ) {
    return DEFAULT_SIGNED_IN_PATH;
  }

  // Belt and braces: resolve it the way a browser would and require the
  // origin to be unchanged, so any parser quirk not listed above still fails.
  const base = "http://same-origin.invalid";
  if (new URL(value, base).origin !== base) {
    return DEFAULT_SIGNED_IN_PATH;
  }

  // Sending someone to a route handler after login renders raw JSON.
  if (value === "/api" || value.startsWith("/api/")) {
    return DEFAULT_SIGNED_IN_PATH;
  }

  return value;
}
