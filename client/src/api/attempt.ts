import { getToken, setToken, postJson, postResource } from "./client";
import { uploadBlob } from "./upload";


// ── teacher-side attempt queries ──────────────────────────────
import { okPayload } from "../lib/result";

import type {
    Assignment,
  SpeakingAssignment,
  SpeakingUnit,
} from "../types/assigment"; // ← will exist after domain step

type AttemptResponse = {
  json: string;
  token: string;
};

type AttemptContext = {
  assignmentId: string;
  contentUrls: Map<string, string>;
  token: string;
};

let activeAttempt: AttemptContext | null = null;

export function getActiveAttempt(): AttemptContext | null {
  return activeAttempt;
}

async function fetchResourceBlob(
  resourceUrl: string,
  token: string
): Promise<string | null> {
  const blob = await postResource(resourceUrl, token);
  if (!blob) return null;
  return URL.createObjectURL(blob);
}

export async function startAttempt(): Promise<AssignmentSession | null> {
  const token = getToken();
  if (!token) return null;

  const text = await postJson("/assigment/attempt", { token });
  if (!text.startsWith("OK:")) {
    console.warn("startAttempt:", text);
    return null;
  }

  let payload: AttemptResponse;
  try {
    payload = JSON.parse(text.slice(3)) as AttemptResponse;
  } catch {
    return null;
  }

  let assignment: SpeakingAssignment;
  try {
    const parsed = JSON.parse(payload.json) as { assignment?: SpeakingAssignment };
    if (!parsed.assignment) return null;
    assignment = parsed.assignment as SpeakingAssignment;
    assignment = scrambleSpeakingAssignment(assignment);
  } catch {
    return null;
  }

  const contentUrls = new Map<string, string>();
  const units = assignment.units ?? [];
  const hydratedUnits: SpeakingUnit[] = await Promise.all(
    units.map(async (unit) => {
      let content = unit.content ?? "";
      let answer: any = unit.answer ?? "";

      if (typeof content === "string" && content.startsWith("http")) {
        contentUrls.set(unit.id, content);
        const blob = await fetchResourceBlob(content, payload.token);
        if (blob) content = blob;
      }

      if (typeof answer === "string" && answer.startsWith("http")) {
        const blob = await fetchResourceBlob(answer, payload.token);
        if (blob) answer = blob;
      }

      return { ...unit, content, answer };
    })
  );

  const hydratedAssignment: SpeakingAssignment = {
    ...assignment,
    units: hydratedUnits,
  };

  activeAttempt = {
    assignmentId: assignment.id,
    contentUrls,
    token: payload.token,
  };

  setToken(payload.token);

  return {
    id: assignment.id,
    user: "attempt",
    assignment: hydratedAssignment,
  };
}

export interface AssignmentSession {
  id: string;
  user: string;
  assignment: Assignment;
}

export async function submitAttempt(
  session: AssignmentSession
): Promise<string> {
  if (!activeAttempt) {
    return "FAIL:No active attempt — call startAttempt first";
  }

  if (session.assignment.type !== "speaking") {
    return "FAIL:Only speaking assignments supported";
  }

  const assignment = session.assignment;
  const ctx = activeAttempt;

  const answerUploads = new Map<string, string>();

  for (const unit of assignment.units) {
    const rawAnswer: any = (unit as any).answer;
    const pending: File | undefined = (unit as any).answerFile;

    let file: File | null = null;

    if (pending instanceof File) {
      file = pending;
    } else if (typeof rawAnswer === "string" && rawAnswer.startsWith("blob:")) {
      try {
        const res = await fetch(rawAnswer);
        const blob = await res.blob();
        file = new File([blob], `answer-${unit.id}.webm`, {
          type: blob.type || "audio/webm",
        });
      } catch {
        return `FAIL:Could not read answer for ${unit.id}`;
      }
    } else if (rawAnswer instanceof Blob) {
      file = new File([rawAnswer], `answer-${unit.id}.webm`, {
        type: rawAnswer.type || "audio/webm",
      });
    }

    if (!file) continue;

    const resp = await uploadBlob(file, ctx.assignmentId);
    if (!resp.startsWith("OK:")) {
      return `FAIL:Upload failed for ${unit.id}: ${resp}`;
    }
    answerUploads.set(unit.id, resp.slice(3).trim());
  }

  const payload = {
    assignment: {
      id: ctx.assignmentId,
      type: assignment.type,
      grade: null,
      units: assignment.units.map((u) => {
        const originalContent = ctx.contentUrls.get(u.id) ?? u.content;
        const uploadedAnswer = answerUploads.get(u.id) ?? null;

        return {
          id: u.id,
          phase: u.phase,
          content: originalContent,
          ...(u.helpful_sentence !== undefined
            ? { helpful_sentence: u.helpful_sentence }
            : {}),
          answer: uploadedAnswer,
          grade: null,
          thinking_time: u.thinking_time,
          speaking_time: u.speaking_time,
        };
      }),
    },
  };

  return postJson("/assigment/attempt/completed", {
    token: ctx.token,
    json: JSON.stringify(payload),
  });
}

export function revokeAttemptBlobs(session: AssignmentSession | null) {
  if (!session || session.assignment.type !== "speaking") return;
  session.assignment.units.forEach((u) => {
    if (typeof u.content === "string" && u.content.startsWith("blob:")) {
      URL.revokeObjectURL(u.content);
    }
    if (typeof u.answer === "string" && u.answer.startsWith("blob:")) {
      URL.revokeObjectURL(u.answer);
    }
  });
  activeAttempt = null;
}

// ── TEMP: will move to domain/scramble.ts in the domain step ──────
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
    units[0],
    blockA[0], blockA[1], blockA[2], blockA[3], blockA[4],
    units[6],
    blockB[0], blockB[1], blockB[2], blockB[3], blockB[4],
  ];
  return { ...assignment, units: out };
}




export interface AttemptRow {
  id: string;
  user: string;
  code: string;
  group: string;
  attempt: number;
  max_attempts: number;
  assigment_id: string;
  assigment_label: string;
  assigment_type: string;
  grade: string; // "" = ungraded
  window: number;
  json: string;
}

/**
 * POST /assigment/attempts
 * Returns the parsed rows, or a `FAIL:...` string on error.
 */
export async function getAttempts(
  token: string
): Promise<AttemptRow[] | string> {
  if (!token) return "FAIL:No session token";

  const text = await postJson("/assigment/attempts", { token });
  const payload = okPayload(text);
  if (payload === null) return text; // already a FAIL: string

  try {
    return JSON.parse(payload) as AttemptRow[];
  } catch (e) {
    return `FAIL:Invalid attempts payload: ${(e as Error).message}`;
  }
}

/**
 * POST /assigment/attempt/grade
 * Body: { token, attempt, grade }
 *   attempt = AttemptRow.id
 *   grade   = "0".."4" or "" for ungraded
 *
 * Returns the server's raw `OK:...` / `FAIL:...`.
 */
export async function gradeAttempt(
  attemptId: string,
  grade: string
): Promise<string> {
  const token = getToken();
  if (!token) return "FAIL:No session token";

  return postJson("/assigment/attempt/grade", {
    token,
    attempt: attemptId,
    grade,
  });
}