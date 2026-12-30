import { commonStyles } from "../../../config/theme";
import { useAssignmentState } from "../../../state/AssignmentStateContext";
import type { SpeakingAssignment, SpeakingUnit } from "../../../types/assignment";

export default function Progressbar() {
  const { session, unitIndex } = useAssignmentState();
  const assigment = session.assignment as SpeakingAssignment;
  const units = assigment.units as SpeakingUnit[];
  const total = units.length;
  const currentValue = unitIndex + 1;
  const progress = total > 0 ? (currentValue / total) * 100 : 0;

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "5px",
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <label
          style={{
            fontSize: commonStyles.button_fontSize,
            fontWeight: commonStyles.button_fontWeight,
            color: commonStyles.purple,
          }}
        >
          {currentValue}/{total}
        </label>
        <label
          style={{
            fontSize: commonStyles.button_fontSize,
            fontWeight: commonStyles.button_fontWeight,
            color: commonStyles.purple,
          }}
        >
          {Math.round(progress)}%
        </label>
      </div>
      <div
        style={{
          width: "100%",
          height: "20px",
          backgroundColor: commonStyles.faded_purple,
          borderRadius: "10px",
          cursor: "pointer",
          position: "relative",
          userSelect: "none",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            backgroundColor: commonStyles.purple,
            borderRadius: "10px",
          }}
        />
      </div>
    </div>
  );
}