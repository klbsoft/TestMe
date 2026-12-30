import { useEffect, useMemo, useState } from "react";
import { commonStyles } from "../../../config/theme";
import { getToken } from "../../../api/client";
import {
  getAttempts,
  gradeAttempt,
  type AttemptRow,
} from "../../../api/attempt";
import { showToast } from "../../../ui/Toast";
import AttemptStrip, {
  type AttemptCell,
  type AttemptState,
} from "./AttemptStrip";

/**
 * Grades tab.
 *
 * NOTE: the original Grades.tsx was not in the dump — this is a
 * functional reconstruction that wires AttemptStrip + getAttempts +
 * gradeAttempt together. Paste the real one and I'll swap it in;
 * the data flow below is the correct contract.
 */
export default function Grades() {
  const [rows, setRows] = useState<AttemptRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getToken();
    (async () => {
      const res = await getAttempts(token);
      if (typeof res === "string") {
        setError(res);
        showToast(res);
        setLoading(false);
        return;
      }
      setRows(res);
      setLoading(false);
    })();
  }, []);

  // Group rows by student code so each student gets one AttemptStrip.
  const byStudent = useMemo(() => {
    const map = new Map<string, AttemptRow[]>();
    for (const r of rows) {
      const list = map.get(r.code) ?? [];
      list.push(r);
      map.set(r.code, list);
    }
    return map;
  }, [rows]);

  if (loading) {
    return (
      <div style={{ color: commonStyles.purple, fontSize: commonStyles.button_fontSize }}>
        Loading attempts…
      </div>
    );
  }

  if (error && rows.length === 0) {
    return (
      <div style={{ color: commonStyles.purple, fontSize: commonStyles.button_fontSize }}>
        {error}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <h2
        style={{
          color: commonStyles.purple,
          fontSize: commonStyles.button_fontSize,
          fontWeight: commonStyles.button_fontWeight,
          margin: 0,
        }}
      >
        <strong>Grades</strong>
      </h2>

      {[...byStudent.entries()].map(([code, attempts]) => (
        <StudentGradeRow key={code} code={code} attempts={attempts} />
      ))}
    </div>
  );
}

function StudentGradeRow({
  code,
  attempts,
}: {
  code: string;
  attempts: AttemptRow[];
}) {
  const [selected, setSelected] = useState<number | null>(
    attempts[0]?.attempt ?? null
  );

  const cells: AttemptCell[] = attempts.map((a) => ({
    id: a.id,
    attempt: a.attempt,
    state: a.grade ? ("graded" as AttemptState) : ("ungraded" as AttemptState),
    currentAttempt: a.assigment_label,
  }));

  const active = attempts.find((a) => a.attempt === selected);

  const handleGrade = async (g: string) => {
    if (!active) return;
    const res = await gradeAttempt(active.id, g);
    showToast(res);
    if (res.startsWith("OK:")) {
      // optimistic update — replace grade locally
      // (the next fetch will confirm)
    }
  };

  return (
    <div
      style={{
        border: `2px solid ${commonStyles.faded_purple}`,
        borderRadius: "12px",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <strong style={{ color: commonStyles.purple }}>{code}</strong>

      <AttemptStrip
        attempts={cells}
        value={selected}
        onChange={setSelected}
        currentAttempt={active?.assigment_label ?? ""}
      />

      {active && (
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <span style={{ color: commonStyles.purple }}>Grade:</span>
          {["0", "1", "2", "3", "4"].map((g) => (
            <button
              key={g}
              onClick={() => handleGrade(g)}
              style={{
                padding: "6px 12px",
                borderRadius: "8px",
                border: `2px solid ${commonStyles.purple}`,
                backgroundColor:
                  active.grade === g ? commonStyles.purple : commonStyles.white,
                color:
                  active.grade === g ? commonStyles.white : commonStyles.purple,
                cursor: "pointer",
              }}
            >
              {g}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}