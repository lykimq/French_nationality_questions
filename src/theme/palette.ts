import type { ThemeColors, ThemeMode } from "../types";

const light: ThemeColors = {
    background: "#FAFAF8",
    card: "#FFFFFF",
    text: "#1A1A1A",
    textSecondary: "#454545",
    textMuted: "#6B6B6B",
    primary: "#1F4E9E",
    primaryLight: "#DCE6F5",
    accent: "#1F4E9E",
    border: "#E3E3E0",
    divider: "#EEEEEA",
    success: "#2E7D32",
    warning: "#B26A00",
    error: "#C62828",
    info: "#1F4E9E",
    buttonText: "#FFFFFF",
    switchTrack: "#C9C9C6",
    switchThumb: "#FFFFFF",
    headerBackground: "#1F4E9E",
    headerText: "#FFFFFF",
};

const dark: ThemeColors = {
    background: "#121212",
    card: "#1E1E1E",
    text: "#EDEDED",
    textSecondary: "#C8C8C8",
    textMuted: "#9A9A9A",
    primary: "#8AB4F8",
    primaryLight: "#23324A",
    accent: "#8AB4F8",
    border: "#333333",
    divider: "#2A2A2A",
    success: "#81C784",
    warning: "#FFB74D",
    error: "#EF9A9A",
    info: "#8AB4F8",
    buttonText: "#0B1B33",
    switchTrack: "#555555",
    switchThumb: "#EDEDED",
    headerBackground: "#1E1E1E",
    headerText: "#EDEDED",
};

export const palettes: Record<ThemeMode, ThemeColors> = { light, dark };
