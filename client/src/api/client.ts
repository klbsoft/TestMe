import { defaultSetting, getToken, setToken, clearToken } from "../config/runtime";
import { FAIL_PREFIX } from "../lib/result";

// Re-export token helpers so callers can do:
//   import { getToken } from "../api/client"
// instead of reaching into config/runtime directly.
export { getToken, setToken, clearToken };

const API_URL = defaultSetting.api_url;

/**
 * POST JSON and return the raw text body (the server's OK:/FAIL: protocol).
 * Network errors are normalized to `FAIL:<message>` so every caller can use
 * the same result-parsing helpers.
 */
export async function postJson(
  path: string,
  body: unknown
): Promise<string> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return await res.text();
  } catch (e) {
    return `${FAIL_PREFIX}Network error: ${(e as Error).message}`;
  }
}

/**
 * POST multipart FormData and return the raw text body.
 * Do NOT set Content-Type — the browser adds the boundary.
 */
export async function postForm(
  path: string,
  fd: FormData
): Promise<string> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      body: fd,
    });
    return await res.text();
  } catch (e) {
    return `${FAIL_PREFIX}Network error: ${(e as Error).message}`;
  }
}

/**
 * POST JSON to an absolute URL (used for fetching server-hosted resources
 * like images/audio that live outside the API base).
 * Returns the response Blob, or null on any failure.
 */
export async function postResource(
  url: string,
  token: string
): Promise<Blob | null> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") ?? "";
    if (ct.startsWith("text/")) return null;
    return await res.blob();
  } catch {
    return null;
  }
}

/**
 * Same as postResource but returns a File (for re-upload under a new bond).
 */
export async function postResourceAsFile(
  url: string,
  token: string
): Promise<File | null> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) return null;

    const contentType =
      res.headers.get("content-type") ?? "application/octet-stream";
    if (contentType.startsWith("text/")) return null;

    const blob = await res.blob();
    const name = url.split("/").pop() ?? `file-${Date.now()}`;
    return new File([blob], name, { type: contentType });
  } catch {
    return null;
  }
}