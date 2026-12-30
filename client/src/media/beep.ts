import { useEffect, useRef } from "react";
import { defaultSetting } from "../config/runtime";

const BEEP_VOLUME = 0.8;

export default function useBeep() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  if (audioRef.current === null && typeof window !== "undefined") {
    const audio = new Audio(`${defaultSetting.base_audio}beep.mp3`);
    audio.preload = "auto";
    audio.volume = BEEP_VOLUME;
    audio.load();
    audioRef.current = audio;
  }

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) audio.pause();
    };
  }, []);

  const beep = () => {
    const audio = audioRef.current;
    if (!audio) return;

    const start = () => {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = BEEP_VOLUME;
      audio.play().catch((err) => console.error("beep failed", err));
    };

    if (audio.readyState >= 4) start();
    else {
      const onCanPlayThrough = () => {
        audio.removeEventListener("canplaythrough", onCanPlayThrough);
        start();
      };
      audio.addEventListener("canplaythrough", onCanPlayThrough);
    }
  };

  return { beep };
}