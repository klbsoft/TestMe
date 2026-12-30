import { useEffect, useRef, useState } from "react";
import Message from "./Message";
import { defaultSetting } from "../../../config/runtime";
import { useAssignmentState, useUpdateAssignment } from "../../../state/AssignmentStateContext";
import type { SpeakingAssignment, SpeakingUnit } from "../../../types/assignment";
import AudioFile from "./Audio";

export default function Avatar() {
  const [bot, setBot] = useState<string>(`${defaultSetting.base_bot}bot.svg`);
  const update = useUpdateAssignment();
  const { is_recording, isTicking, isListening, answer_state, session, unitIndex, answer_saved, completed, isPlaying } =
    useAssignmentState();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const base = `${defaultSetting.base_bot}`;
    if (is_recording === true) {
      setBot(`${base}bot-listen-static.svg`);
      return;
    }
    if (isTicking === true) {
      setBot(`${base}bot-questions-no-marks.svg`);
      return;
    }
    if (isPlaying === true) {
      setBot(`${base}bot-talks-static.svg`);
      return;
    }
    setBot(`${base}bot.svg`);
  }, [isTicking, is_recording, isPlaying]);

  useEffect(() => {
    if (isTicking === false) return;
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    update((prev) => {
      const assigment = prev.session.assignment as SpeakingAssignment;
      const units = assigment.units as SpeakingUnit[];
      const unit = units[prev.unitIndex];
      return {
        timer_current: unit.thinking_time,
        timer_started: unit.thinking_time,
        label_message: "Wait for the timer to talk...",
      };
    });

    timerRef.current = setInterval(() => {
      update((prev) => {
        if (prev.timer_current > 0) {
          return { timer_current: prev.timer_current - 1 };
        }
        if (timerRef.current !== null) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return {
          is_recording: true,
          answer_saved: false,
          isTicking: false,
          isListening: true,
          message_note: " : SPEAK NOW!!!",
        };
      });
    }, 1000);
  }, [isTicking]);

  useEffect(() => {
    update((prev) => {
      if (prev.unitIndex === 0) {
        const assigment = prev.session.assignment as SpeakingAssignment;
        const units = assigment.units as SpeakingUnit[];
        const content = units[prev.unitIndex].content;
        return {
          audio_file: content,
          isPlaying: true,
          label_message: "Listen to the bot.",
        };
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    update((prev) => {
      if (prev.unitIndex === 6 && prev.answer_state === 5) {
        const assigment = prev.session.assignment as SpeakingAssignment;
        const units = assigment.units as SpeakingUnit[];
        const content = units[prev.unitIndex].content;
        return {
          audio_file: content,
          isPlaying: true,
          label_message: "Listen to the bot.",
        };
      }
      return prev;
    });
  }, [unitIndex, answer_state]);

  useEffect(() => {
    update((prev) => {
      if (prev.unitIndex > 7) {
        const assigment = prev.session.assignment as SpeakingAssignment;
        const units = assigment.units as SpeakingUnit[];
        const content = units[prev.unitIndex].content;
        return {
          audio_file: content,
          isPlaying: true,
          message_note: "",
          label_message: "Listen to the bot.",
        };
      }
      return prev;
    });
  }, [unitIndex]);

  return (
    <div
      className="page-transition"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "8px",
      }}
    >
      <Message />
      <AudioFile />
      <img
        onDragStart={(e) => e.preventDefault()}
        src={bot}
        width={"140px"}
        height={"140px"}
        style={{ marginTop: "10px" }}
      />
    </div>
  );
}