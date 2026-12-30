import { useState } from "react";
import { commonStyles } from "../../config/theme";
import StartGate from "./StartGate";

/**
 * StudentDoor — the access-code wall.
 *
 * NOTE: the original StudentDoor.tsx was not in the dump. This is a
 * minimal reconstruction: `state` toggles between the wall (false)
 * and StartGate (true). StartGate receives `setter` so it can kick
 * back to the wall on start failure, and Completed kicks back after
 * submit.
 *
 * Paste the real file and I'll swap it in.
 */
export default function StudentDoor() {
  const [state, setState] = useState(false);

  if (state) {
    return <StartGate state={state} setter={setState} />;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: commonStyles.white,
      }}
    >
      <div
        style={{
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
        }}
      >
        <p
          style={{
            color: commonStyles.white,
            fontSize: commonStyles.button_fontSize,
            fontWeight: commonStyles.button_fontWeight,
            textAlign: "center",
          }}
        >
          Enter your access code
        </p>
        {/* TODO: the real wall UI — code input + validate → setState(true) */}
      </div>
    </div>
  );
}