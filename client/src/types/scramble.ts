import type { SpeakingAssignment, SpeakingUnit } from "./assignment";

/**
 * Draw-without-replacement shuffle.
 *
 * Given [a, b, c, d, e], repeatedly pick a random index from the
 * remaining list, remove it, and push it onto the output. Each output
 * slot is a random element that hasn't been used yet.
 */
export function drawShuffle<T>(input: T[]): T[] {
  const remaining = [...input];
  const out: T[] = [];
  while (remaining.length > 0) {
    const i = Math.floor(Math.random() * remaining.length);
    out.push(remaining[i]);
    remaining.splice(i, 1);
  }
  return out;
}

/**
 * Scramble the 12-unit speaking assignment with draw-without-replacement,
 * keeping the dialogs at index 0 and 6 fixed.
 *
 *   0      = dialog  (fixed)
 *   1..5   = block A (5 questions, drawn without replacement)
 *   6      = dialog  (fixed)
 *   7..11  = block B (5 questions, drawn without replacement)
 */
export function scrambleSpeakingAssignment(
  assignment: SpeakingAssignment
): SpeakingAssignment {
  const units = assignment.units;

  if (units.length !== 12) {
    console.error(
      `[scramble] expected 12 units, got ${units.length} — returning unchanged`
    );
    return { ...assignment, units: [...units] };
  }

  const blockA = drawShuffle(units.slice(1, 6));
  const blockB = drawShuffle(units.slice(7, 12));

  const out: SpeakingUnit[] = [
    units[0],   // 0: dialog
    blockA[0],  // 1
    blockA[1],  // 2
    blockA[2],  // 3
    blockA[3],  // 4
    blockA[4],  // 5
    units[6],   // 6: dialog
    blockB[0],  // 7
    blockB[1],  // 8
    blockB[2],  // 9
    blockB[3],  // 10
    blockB[4],  // 11
  ];

  console.log(
    "[scramble] ids before:",
    units.map((u) => u.id).join(",")
  );
  console.log(
    "[scramble] ids after :",
    out.map((u) => u.id).join(",")
  );

  return { ...assignment, units: out };
}