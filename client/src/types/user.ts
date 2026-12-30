// User-facing types. No imports.

export interface UserLogin {
  code: string;
  password: string;
}

export interface UserInfo {
  code: string;
  password: string;
  teacher: string;
  assignments: Assignment[];
}

// Imported lazily to avoid a cycle — see note below.
import type { Assignment } from "./assignment";

// Token helpers live in config/runtime.ts. Re-exported here only so
// types/ can be the single import surface for "everything about auth".
// (If you'd rather not re-export, delete these two lines and import
//  from config/runtime directly.)
export { getToken, setToken, clearToken } from "../config/runtime";