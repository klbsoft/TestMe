import { commonStyles } from "../../../config/theme";
import GlobalView from "./GlobalView";

/**
 * Groups tab. Wraps <GlobalView/> with a title.
 *
 * NOTE: the original Groups.tsx was not in the dump — this is a
 * minimal shell so ContentArea compiles. Paste the real one and I'll
 * swap it in.
 */
export default function Groups() {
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
        <strong>Groups</strong>
      </h2>
      <GlobalView />
    </div>
  );
}