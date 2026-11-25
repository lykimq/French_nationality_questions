// Resolved appearance used for colors
export type ThemeMode = "light" | "dark";

// What the user picks in Settings; "system" follows the device appearance
export type ThemePreference = ThemeMode | "system";

// Color palette for UI components, provided by ThemeContext
export interface ThemeColors {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    primary: string;
    primaryLight: string;
    border: string;
    divider: string;
    error: string;
    buttonText: string;
    switchTrack: string;
    switchThumb: string;
}

// Resolved theme provided to components by ThemeContext
export interface Theme {
    mode: ThemeMode;
    colors: ThemeColors;
}
