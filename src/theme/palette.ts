import type { ThemeColors, ThemeMode } from "../types";

const light: ThemeColors = {
    background: "#FAFAF8",
    card: "#FFFFFF",
    text: "#1A1A1A",
    textSecondary: "#454545",
    textMuted: "#6B6B6B",
    primary: "#1F4E9E",
    primaryLight: "#DCE6F5",
    border: "#E3E3E0",
    divider: "#EEEEEA",
    error: "#C62828",
    buttonText: "#FFFFFF",
    switchTrack: "#C9C9C6",
    switchThumb: "#FFFFFF",
};

const dark: ThemeColors = {
    background: "#121212",
    card: "#1E1E1E",
    text: "#EDEDED",
    textSecondary: "#C8C8C8",
    textMuted: "#9A9A9A",
    primary: "#8AB4F8",
    primaryLight: "#23324A",
    border: "#333333",
    divider: "#2A2A2A",
    error: "#EF9A9A",
    buttonText: "#0B1B33",
    switchTrack: "#555555",
    switchThumb: "#EDEDED",
};

export const palettes: Record<ThemeMode, ThemeColors> = { light, dark };
