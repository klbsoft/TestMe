// The server speaks a tiny string protocol:
//   "OK:<payload>"   → success
//   "FAIL:<reason>"  → failure
//   anything else    → treated as failure with the raw text as reason

export const OK_PREFIX = "OK:" as const;
export const FAIL_PREFIX = "FAIL:" as const;

export function isOk(result: string): boolean {
  return result.startsWith(OK_PREFIX);
}

export function isFail(result: string): boolean {
  return result.startsWith(FAIL_PREFIX);
}

/**
 * Strip the OK:/FAIL: prefix. If neither prefix is present, returns the
 * input unchanged (so callers can show the raw server text).
 */
export function stripPrefix(result: string): string {
  if (isOk(result)) return result.slice(OK_PREFIX.length);
  if (isFail(result)) return result.slice(FAIL_PREFIX.length);
  return result;
}

/**
 * Extract the payload from a successful result, or null if it failed.
 * Trims whitespace — upload responses often look like "OK: name.webm\n".
 */
export function okPayload(result: string): string | null {
  if (!isOk(result)) return null;
  return result.slice(OK_PREFIX.length).trim();
}

/**
 * Extract the reason from a failed result, or the raw text if it didn't
 * use the FAIL: prefix (so we never lose information).
 */
export function failReason(result: string): string {
  if (isFail(result)) return result.slice(FAIL_PREFIX.length);
  return result;
}

export type Result<T = string> =
  | { ok: true; value: T }
  | { ok: false; reason: string };

/**
 * Normalize a raw server string into a typed Result.
 * Useful when the payload needs JSON.parse.
 */
export function parseResult<T = string>(
  raw: string,
  parse?: (payload: string) => T
): Result<T> {
  const payload = okPayload(raw);
  if (payload === null) return { ok: false, reason: failReason(raw) };
  try {
    return { ok: true, value: parse ? parse(payload) : (payload as unknown as T) };
  } catch (e) {
    return { ok: false, reason: `Could not parse payload: ${(e as Error).message}` };
  }
}