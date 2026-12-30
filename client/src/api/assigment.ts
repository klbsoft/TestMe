import { getToken, postJson, postResourceAsFile } from "./client";
import { uploadBlob } from "./upload.api";
import { randomString } from "../lib/random";
import type { AssignmentKind, DraftUnit } from "../features/manager/create/types";

export type AssignmentRecord = {
  json: string;
  max_attempts: number;
  label: string;
  assigment_type: string;
  bond: string;
};

export type SubmitMeta = {
  label: string;
  kind: AssignmentKind;
  maxAttempts: number;
};

export async function fetchCurrentAssignment(): Promise<AssignmentRecord | null> {
  const token = getToken();
  if (!token) return null;

  const text = await postJson("/assigment/teacher/info", { token });
  if (!text.startsWith("OK:")) return null;
  try {
    return JSON.parse(text.slice(3)) as AssignmentRecord;
  } catch {
    return null;
  }
}

/**
 * Fetch an existing server resource as a File so it can be re-uploaded
 * under a new bond. Returns null on any failure.
 */
export async function fetchResourceAsFile(resourceUrl: string): Promise<File | null> {
  const token = getToken();
  if (!token) return null;
  return postResourceAsFile(resourceUrl, token);
}

export async function submitAssignment(
  units: DraftUnit[],
  meta: SubmitMeta
): Promise<string> {
  const token = getToken();
  if (!token) return "FAIL:Not logged in";

  const bond = randomString(32);

  const uploadResults = new Map<string, string>();
  for (const unit of units) {
    let fileToUpload: File | null = null;

    if (unit.contentFile) {
      fileToUpload = unit.contentFile;
    } else if (unit.content && unit.content.startsWith("http")) {
      fileToUpload = await fetchResourceAsFile(unit.content);
      if (!fileToUpload) {
        return `FAIL:Could not reload existing file for ${unit.id}`;
      }
    } else {
      continue;
    }

    const resp = await uploadBlob(fileToUpload, bond);
    if (!resp.startsWith("OK:")) {
      return `FAIL:Upload failed for ${unit.id}: ${resp}`;
    }
    uploadResults.set(unit.id, resp.slice(3).trim());
  }

  const payload = {
    assignment: {
      id: `assigment_${Date.now()}`,
      type: meta.kind,
      grade: null,
      units: units.map((u) => ({
        id: u.id,
        phase: u.phase,
        content: uploadResults.get(u.id) ?? u.content,
        ...(u.helpful_sentence !== undefined
          ? { helpful_sentence: u.helpful_sentence }
          : {}),
        answer: u.answer || null,
        grade: null,
        thinking_time: u.thinking_time,
        speaking_time: u.speaking_time,
      })),
    },
  };

  return postJson("/assigment/update", {
    token,
    json: JSON.stringify(payload),
    max_attempts: meta.maxAttempts,
    label: meta.label,
    assigment_type: meta.kind,
    bond,
  });
}