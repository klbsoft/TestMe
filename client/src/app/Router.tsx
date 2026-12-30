import { useEffect, useState } from "react";
import Management from "../features/manager/Manager";
import StudentDoor from "../features/student/StudentDoor";
import { RoleChooser } from "../features/auth/RoleChooser";

export const ROUTES = {
  admin: "/testme/admin",
  student: "/testme/student",
  root: "/testme",
} as const;

export function navigate(to: string) {
  window.history.pushState({}, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function usePath(): string {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return path;
}

export function AppRouter() {
  const path = usePath();

  if (path === ROUTES.admin) return <Management />;
  if (path === ROUTES.student) return <StudentDoor />;
  return <RoleChooser />;
}