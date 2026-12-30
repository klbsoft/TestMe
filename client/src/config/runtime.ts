// Runtime settings (paths, timers) + in-memory token storage.
// No React. No network calls.

export type Setting = {
  api_url: string;
  base_path: string;
  base_imgs: string;
  base_icons: string;
  base_bank: string;
  base_bot: string;
  base_audio: string;
  base_dialogs: string;
  initial_count_down: number;
  analize_picture_timer: number;
  answer_picture_timer: number;
  think_about_listening: number;
};

const base = "/testme/";

export const defaultSetting: Setting = {
  api_url: `/testme-api`,
  initial_count_down: 60,
  analize_picture_timer: 1,
  answer_picture_timer: 4,
  think_about_listening: 5,
  base_path: base,
  base_imgs: `${base}imgs/`,
  base_icons: `${base}imgs/icons/`,
  base_bank: `${base}imgs/bank/`,
  base_bot: `${base}imgs/bot/`,
  base_audio: `${base}audio/`,
  base_dialogs: `${base}audio/dialogs/`,
};

// ── token storage ──────────────────────────────────────────────
// Single in-memory slot. Re-exported from api/client.ts so
// components never import this directly.
let _token = "";

export function setToken(token: string): void {
  _token = token;
}

export function getToken(): string {
  return _token;
}

export function clearToken(): void {
  _token = "";
}