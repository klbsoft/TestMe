import type { Assignment } from "./assignment";

export interface AssignmentSession {
  id: string;
  user: string;
  assignment: Assignment;
}

export interface AssignmentState {
  session: AssignmentSession;
  unitIndex: number;
  answer_state: number;
  timer_current: number;
  timer_started: number;
  timeElapsed: number;
  maxTimePerAnswer: number;
  maxSessionTime: number;
  is_recording: boolean;
  answer_saved: boolean;
  completed: boolean;
  label_message: string;
  audio_file: string;
  isPlaying: boolean;
  isTicking: boolean;
  isListening: boolean;
  message_note: string;
}