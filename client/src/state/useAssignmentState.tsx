// Selectors over AssignmentState. Read-only derivations.
// Each one calls useAssignmentState() and narrows.

import { useAssignmentState } from "./AssignmentStateContext";
import type { SpeakingAssignment, SpeakingUnit } from "../types/assignment";

/**
 * True when the current unit's id starts with "dialog_".
 * Used by Image, Message, and any component that treats dialog units
 * differently from question units.
 */
export function useIsDialog(): boolean {
  const { session, unitIndex } = useAssignmentState();
  const assignment = session.assignment as SpeakingAssignment;
  const units = assignment.units as SpeakingUnit[];
  const unit = units[unitIndex];
  const type = unit?.id.substring(0, unit?.id.indexOf("_"));
  return type === "dialog";
}

/**
 * The current unit, narrowed to SpeakingUnit. Returns null if the
 * assignment isn't speaking or the index is out of range.
 */
export function useCurrentUnit(): SpeakingUnit | null {
  const { session, unitIndex } = useAssignmentState();
  if (session.assignment.type !== "speaking") return null;
  const assignment = session.assignment as SpeakingAssignment;
  return assignment.units[unitIndex] ?? null;
}