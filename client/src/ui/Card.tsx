import type { ReactNode } from "react";
import { commonStyles } from "../../config/theme";

type Props = {
  variant?: "purple" | "clear";
  children: ReactNode;
  /** Extra inline styles merged onto the outer card. */
  style?: React.CSSProperties;
};

/**
 * Centered card used across auth and student screens.
 *
 *   variant="purple"  → RoleChooser, LoginPage, StudentDoor
 *                       40% width, min 280, max 400, 25px radius
 *   variant="clear"   → CheatDetected, Completed
 *                       100% width, max 500, 22px radius, 2px white border
 */
export default function Card({ variant = "purple", children, style }: Props) {
  const base: React.CSSProperties =
    variant === "purple"
      ? {
          width: "40%",
          minWidth: "280px",
          maxWidth: "400px",
          backgroundColor: commonStyles.purple,
          borderRadius: "25px",
          padding: "30px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
        }
      : {
          backgroundColor: commonStyles.clear_purple,
          borderRadius: "22px",
          padding: "40px 60px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
          border: `solid 2px ${commonStyles.white}`,
          maxWidth: "500px",
          width: "100%",
        };

  return <div style={{ ...base, ...style }}>{children}</div>;
}