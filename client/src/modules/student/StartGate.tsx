import { useEffect, useState } from "react";
import { AssignmentStateProvider } from "../../state/AssignmentStateContext";
import type { AssignmentSession } from "../../types/attempt";
import { commonStyles } from "../../config/theme";
import { defaultSetting } from "../../config/runtime";
import CountDown from "./CountDown";
import DescribeTheImage from "./describe/Describe";
import { PermissionsGate, usePermissions } from "./PermissionsGate";
import { startAttempt } from "../../api/attempt";

export default function StartGate({
  state,
  setter,
}: {
  state: boolean;
  setter: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <PermissionsGate>
      <StartGateInner state={state} setter={setter} />
    </PermissionsGate>
  );
}

function StartGateInner({
  state,
  setter,
}: {
  state: boolean;
  setter: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { status, errorMsg, requestPermissions } = usePermissions();
  const COUNTDOWN_SECONDS = defaultSetting.initial_count_down;

  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [timer, setTimer] = useState(COUNTDOWN_SECONDS);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [session, setSession] = useState<AssignmentSession | null>(null);

  const done = timer <= 0;

  const enterFullscreen = () => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch(() => {});
    }
  };

  const handleStart = async () => {
    if (loading) return;

    setLoading(true);
    setLoadError(null);

    try {
      const loadedSession = await startAttempt();
      if (!loadedSession) {
        setLoadError("Could not load the assignment. Please try again.");
        return;
      }

      setSession(loadedSession);

      enterFullscreen();
      const ok = await requestPermissions();
      if (!ok) return;

      setTimer(COUNTDOWN_SECONDS);
      setPhase("running");
    } catch {
      setter(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => setTimer((p) => (p > 0 ? p - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "running" && done) setPhase("done");
  }, [done, phase]);

  const initial = session
    ? {
        session,
        unitIndex: 0,
        timeElapsed: 0,
        maxTimePerAnswer: 45,
        maxSessionTime: 900,
        timer_current: 0,
        timer_started: 0,
        answer_state: 0,
        is_recording: false,
        label_message: "",
        message_note: "",
        answer_saved: false,
        completed: false,
        audio_file: null as any,
        isPlaying: false,
        isListening: false,
        isTicking: false,
      }
    : null;

  if (phase === "running" && initial) {
    return (
      <AssignmentStateProvider initial={initial}>
        <CountDown current={timer} started={COUNTDOWN_SECONDS} label="Be seated" />
      </AssignmentStateProvider>
    );
  }

  if (phase === "done" && initial) {
    return (
      <AssignmentStateProvider initial={initial}>
        <DescribeTheImage setter={setter} />
      </AssignmentStateProvider>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px",
      }}
    >
      <button
        onClick={handleStart}
        disabled={loading}
        style={{
          padding: "24px 64px",
          fontSize: "28px",
          fontWeight: "bold",
          color: commonStyles.white,
          backgroundColor: loading ? commonStyles.faded_purple : commonStyles.purple,
          border: "none",
          borderRadius: "16px",
          cursor: loading ? "not-allowed" : "pointer",
          letterSpacing: "1px",
          textTransform: "uppercase",
          boxShadow: "0 8px 30px rgba(0,0,0,0.25)",
        }}
      >
        {loading ? "Loading…" : "Start"}
      </button>

      {loadError && (
        <p
          style={{
            color: commonStyles.purple,
            fontSize: 16,
            fontWeight: "bold",
            margin: 0,
            textAlign: "center",
            maxWidth: 320,
          }}
        >
          {loadError}
        </p>
      )}

      {status === "blocked" && (
        <p
          style={{
            color: commonStyles.purple,
            fontSize: 16,
            fontWeight: "bold",
            margin: 0,
            textAlign: "center",
            maxWidth: 320,
          }}
        >
          {errorMsg} Please allow the microphone in your browser, then press Start again.
        </p>
      )}
    </div>
  );
}