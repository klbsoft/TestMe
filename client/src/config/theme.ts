// Visual tokens only. No runtime settings, no network, no token logic.

export type CommonStyles = {
  text_font_size: string;
  text_font_weight: string;
  button_fontSize: string;
  button_fontWeight: string;
  white: string;
  purple: string;
  clear_purple: string;
  faded_purple: string;
};

export const commonStyles: CommonStyles = {
  text_font_size: "clamp(16px, 2.5vw, 24px)",
  text_font_weight: "400",
  button_fontSize: "clamp(16px, 2vw, 24px)",
  button_fontWeight: "500",
  white: "#ffffff",
  purple: "#aa3bff",
  clear_purple: "#c084fc",
  faded_purple: "#c084fc80",
};