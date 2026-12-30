// Phase / kind enums + pure predicates. No imports.

export enum AssignmentType {
  speaking = "speaking",
  listening = "listening",
  writing = "writing",
}

export enum SpeakingPhase {
  describe_image = "describe_image",
  repeat_audio = "repeat_audio",
}

// The manager-side DraftUnit uses its own Phase alias.
export type Phase = "describe_image" | "repeat_audio";

export const isDescribePhase = (phase: Phase): boolean =>
  phase === "describe_image";

export const isRepeatPhase = (phase: Phase): boolean =>
  phase === "repeat_audio";