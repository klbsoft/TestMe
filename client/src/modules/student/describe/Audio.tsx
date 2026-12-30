import { useEffect, useRef } from "react";
import { useAssignmentState, useUpdateAssignment } from "../../../state/AssignmentStateContext";
import type { SpeakingAssignment, SpeakingUnit } from "../../../types/assignment";

export default function AudioFile() {
  const { isPlaying, audio_file } = useAssignmentState();
  const update = useUpdateAssignment();

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";

    const handleEnded = () => {
      update((prev) => {
        if (prev.unitIndex === 0) {
          const index = prev.unitIndex + 1;
          return {
            unitIndex: index,
            isPlaying: false,
          };
        }
        if (prev.unitIndex === 6) {
          const index = prev.unitIndex + 1;
          const assigment = prev.session.assignment as SpeakingAssignment;
          const units = assigment.units as SpeakingUnit[];
          const content = units[index].content;
          return {
            unitIndex: index,
            audio_file: content,
            isPlaying: true,
            isTicking: false,
            message_note: "",
          };
        }
        return {
          isPlaying: false,
          isTicking: prev.unitIndex > 6 ? true : false,
          message_note: "",
        };
      });
    };
    audio.addEventListener("ended", handleEnded);
    audioRef.current = audio;

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio_file && audio.src !== audio_file) {
      audio.src = audio_file;
      audio.load();
    }
  }, [audio_file]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const audio = audioRef.current;
      if (!audio) return;
      if (isPlaying) {
        if (!audio.src) return;
        audio.play().catch((err) => {
          console.error("play failed", err);
          update({ isPlaying: false });
        });
      } else {
        audio.pause();
      }
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [isPlaying, audio_file]);

  return <div />;
}