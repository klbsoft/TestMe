import { commonStyles } from "../../config/theme";
import ContentArea from "./ContentArea";

/**
 * Teacher module shell. Renders the header + <ContentArea/>.
 *
 * NOTE: the original Manager.tsx was not in the provided dump, so this is
 * a faithful reconstruction from how ContentArea.tsx and Router.tsx use it.
 * If the real Manager.tsx has nav buttons / header chrome, paste it and
 * I'll swap this out — the only thing that matters for the refactor is
 * that Manager renders <ContentArea /> and nothing else imports Manager
 * except app/Router.tsx.
 */
export default function Manager() {
  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        backgroundColor: commonStyles.white,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <ContentArea />
    </div>
  );
}