import type { ReactNode } from "react";
import { AuthProvider } from "../features/auth/AuthContext";
// import { UserSessionProvider } from "../state/UserSessionContext";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {/* <UserSessionProvider> */}
      {children}
      {/* </UserSessionProvider> */}
    </AuthProvider>
  );
}