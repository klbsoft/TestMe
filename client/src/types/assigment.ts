import { AssignmentType, SpeakingPhase } from "./phases";

export interface SpeakingUnit {
  id: string;
  phase: SpeakingPhase;
  /** describe_image: image url | repeat_audio: audio url */
  content: any;
  /** Only for describe_image phase */
  helpful_sentence?: string;
  /** Audio blob from student */
  answer: any;
  grade: string | null;
  thinking_time: number;
  speaking_time: number;
}

export interface SpeakingAssignment {
  id: string;
  type: AssignmentType.speaking;
  grade: string | null;
  units: SpeakingUnit[];
}

export interface ListeningAssignment {
  id: string;
  type: AssignmentType.listening;
  grade: string | null;
  // units: ListeningUnit[]
}

export interface WritingAssignment {
  id: string;
  type: AssignmentType.writing;
  grade: string | null;
  // units: WritingUnit[]
}

export type Assignment =
  | SpeakingAssignment
  | ListeningAssignment
  | WritingAssignment;