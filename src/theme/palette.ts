import type { ThemeColors, ThemeMode } from "../types";

const light: ThemeColors = {
    background: "#F5F7FB",
    card: "#FFFFFF",
    text: "#1A1A1A",
    textSecondary: "#454545",
    textMuted: "#6B6B6B",
    primary: "#1F4E9E",
    primaryLight: "#DCE6F5",
    border: "#DDE3EE",
    divider: "#E8ECF4",
    error: "#C62828",
    buttonText: "#FFFFFF",
    switchTrack: "#C9C9C6",
    switchThumb: "#FFFFFF",
};

const dark: ThemeColors = {
    background: "#0E1420",
    card: "#182033",
    text: "#EDEDED",
    textSecondary: "#C8C8C8",
    textMuted: "#9A9A9A",
    primary: "#8AB4F8",
    primaryLight: "#23324A",
    border: "#2A3550",
    divider: "#222C42",
    error: "#EF9A9A",
    buttonText: "#0B1B33",
    switchTrack: "#555555",
    switchThumb: "#EDEDED",
};

export const palettes: Record<ThemeMode, ThemeColors> = { light, dark };

/** Text and icon color on a chapter fill or any other saturated fill. */
export const ON_FILL = "#FFFFFF";
/** Secondary text on a fill, such as a subtitle. */
export const ON_FILL_MUTED = "rgba(255, 255, 255, 0.85)";
/** A soft white layer on a fill, for pills and decorative circles. */
export const ON_FILL_SOFT = "rgba(255, 255, 255, 0.18)";
