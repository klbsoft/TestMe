import { postJson } from "./client";

/**
 * Auth endpoints. These are stubs — the current codebase doesn't call
 * them yet (login is not implemented). Kept here so future auth work
 * has a clear home instead of reaching for raw fetch().
 */

export type LoginRequest = { code: string; password: string };
export type SignupRequest = { code: string; password: string; teacher?: string };

export async function login(req: LoginRequest): Promise<string> {
  return postJson("/login", req);
}

export async function signup(req: SignupRequest): Promise<string> {
  return postJson("/signup", req);
}

export async function syncUser(payload: unknown): Promise<string> {
  return postJson("/sync", payload);
}

export async function apm(payload: unknown): Promise<string> {
  return postJson("/apm", payload);
}

export async function session(payload: unknown): Promise<string> {
  return postJson("/session", payload);
}