import { commonStyles } from "../../config/theme";

type Props = {
  /** Outer diameter in px. Inner circle is 86% of this. */
  size: number;
  /** 0–100. Filled portion of the ring (from the top, clockwise). */
  percent: number;
  /** Content inside the inner circle. */
  children?: React.ReactNode;
  /** Font size for the inner text. Defaults to a scale based on `size`. */
  fontSize?: string | number;
};

/**
 * Circular progress ring — conic-gradient track with a purple inner disc.
 *
 * Used by CountDown (big) and Message's timer (small). The inner disc is
 * always 86% of the outer size, matching the original 220/190 and 84/50
 * ratios (190/220 ≈ 0.864, 50/84 ≈ 0.595 — the second one is smaller, so
 * pass `fontSize` when you need to override).
 */
export default function Ring({ size, percent, children, fontSize }: Props) {
  const inner = Math.round(size * 0.86);
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `conic-gradient(${commonStyles.faded_purple} ${clamped}%, ${commonStyles.white} ${clamped}%)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: inner,
          height: inner,
          borderRadius: "50%",
          backgroundColor: commonStyles.purple,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: commonStyles.white,
          fontSize: fontSize ?? Math.round(size * 0.29),
          fontWeight: commonStyles.button_fontWeight,
          lineHeight: 1,
        }}
      >
        {children}
      </div>
    </div>
  );
}