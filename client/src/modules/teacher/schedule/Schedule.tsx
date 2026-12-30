import { commonStyles } from "../../../config/theme";
import Calendar from "./Calendar";

/**
 * Schedule tab. Wraps <Calendar/> with a title.
 *
 * NOTE: the original Schedule.tsx was not in the dump — this is a
 * minimal shell so ContentArea compiles. Paste the real one and I'll
 * swap it in.
 */
export default function Schedule() {
  return (
    <div>
      <h2
        style={{
          color: commonStyles.purple,
          fontSize: commonStyles.button_fontSize,
          fontWeight: commonStyles.button_fontWeight,
          marginBottom: "20px",
        }}
      >
        <strong>Schedule</strong>
      </h2>
      <Calendar />
    </div>
  );
}