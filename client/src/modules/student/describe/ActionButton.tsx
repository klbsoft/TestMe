import { useState, useEffect, useRef } from "react";
import { commonStyles } from "../../../config/theme";
import {
  useAssignmentState,
  useUpdateAssignment,
} from "../../../state/AssignmentStateContext";
import type { SpeakingAssignment, SpeakingUnit } from "../../../types/assignment";
import useBeep from "../../../media/beep";
import {
  cancelRecording,
  finishRecording,
  startRecording,
} from "../../../media/recorder";

export default function ActionButton() {
  const [waveHeights, setWaveHeights] = useState<number[]>([
    10, 20, 15, 30, 25, 35, 20, 15, 25, 30, 15, 20,
  ]);
  const { unitIndex, session, timer_current, is_recording, answer_state, label_message } =
    useAssignmentState();
  const { beep } = useBeep();

  const [buttonColor] = useState(commonStyles.purple);
  const update = useUpdateAssignment();
  const [buffer, setBuffer] = useState<Blob | null>(null);

  useEffect(() => {
    if (buffer === null) return;

    update((prev) => {
      const assignment = prev.session.assignment as SpeakingAssignment;

      const units = assignment.units.map((unit, index) => {
        const isCurrentUnit = index === prev.unitIndex;
        if (!isCurrentUnit) return unit;
        return { ...unit, answer: buffer };
      });
      const isLast = prev.unitIndex >= assignment.units.length - 1;

      const nextAssignment = { ...assignment, units };
      const nextSession = { ...prev.session, assignment: nextAssignment };
      return {
        session: nextSession,
        answer: buffer as any,
        is_recording: false,
        isListening: false,
        unitIndex: isLast ? prev.unitIndex : prev.unitIndex + 1,
        answer_state: prev.answer_state + 1,
        answer_saved: true,
        completed: isLast,
      };
    });
  }, [buffer]);

  useEffect(() => {
    if (!is_recording) return;
    beep();

    startRecording().catch((err) => {
      console.error("[recorder] start failed:", err);
      update({ is_recording: false });
    });

    update((prev) => {
      const assigment = prev.session.assignment as SpeakingAssignment;
      const units = assigment.units as SpeakingUnit[];
      const unit = units[prev.unitIndex];
      const answer_timer = unit.speaking_time;
      return { timer_current: answer_timer, timer_started: answer_timer };
    });

    const waveId = setInterval(() => {
      setWaveHeights((prev) => prev.map(() => Math.floor(Math.random() * 10) + 2));
    }, 100);

    const timerId = setInterval(() => {
      update((prev) => {
        if (prev.timer_current === 0) {
          finishRecording()
            .then((blob) => {
              setBuffer(blob);
            })
            .catch((err) => {
              console.warn("[recorder] finish failed:", err);
              setBuffer(null);
              return {
                answer: null,
                is_recording: false,
                unitIndex: prev.unitIndex + 1,
                answer_state: prev.answer_state + 1,
                message_note: "",
              };
            });

          clearInterval(timerId);
          return { timer_current: 0, message_note: "" };
        }
        return { timer_current: prev.timer_current - 1 };
      });
    }, 1000);

    return () => {
      clearInterval(waveId);
      clearInterval(timerId);
      cancelRecording();
    };
  }, [is_recording]);

  useEffect(() => {
    if (unitIndex > 0 && answer_state < 5) {
      Start();
    }
  }, [unitIndex]);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function Start() {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    update((prev) => {
      const assigment = prev.session.assignment as SpeakingAssignment;
      const units = assigment.units as SpeakingUnit[];
      const unit = units[prev.unitIndex];
      const analize_timer = unit.thinking_time;
      return {
        timer_current: analize_timer,
        timer_started: analize_timer,
        label_message: "Look at the image carefully...",
      };
    });

    timerRef.current = setInterval(() => {
      update((prev) => {
        if (prev.timer_current > 0) {
          return { timer_current: prev.timer_current - 1 };
        }
        if (prev.timer_current === 0) {
          if (timerRef.current !== null) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          return {
            is_recording: true,
            message_note: " : SPEAK NOW!!!",
          };
        }
        return {};
      });
    }, 1000);
  }

  return (
    <div
      style={{
        backgroundColor: is_recording ? commonStyles.faded_purple : buttonColor,
        borderRadius: "15px",
        padding: is_recording ? "5px 20px" : "15px 20px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        cursor: "pointer",
        gap: "5px",
        minHeight: is_recording ? "12px" : "50px",
        boxSizing: "border-box",
      }}
    >
      {is_recording ? (
        <div style={{ display: "flex", alignItems: "center", gap: "3px", height: "10px" }}>
          {waveHeights.map((height, index) => (
            <div
              key={index}
              style={{
                width: "4px",
                height: `${height}px`,
                maxHeight: "10px",
                backgroundColor: commonStyles.white,
                borderRadius: "2px",
                transition: "height 0.15s ease-in-out",
              }}
            />
          ))}
        </div>
      ) : (
        <div
          style={{
            color: commonStyles.white,
            fontSize: commonStyles.button_fontSize,
            fontWeight: commonStyles.button_fontWeight,
            minWidth: "80px",
            textAlign: "center",
          }}
        >
          {label_message}
        </div>
      )}
    </div>
  );
}