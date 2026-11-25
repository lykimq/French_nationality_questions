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
    accent: string;
    border: string;
    divider: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    buttonText: string;
    switchTrack: string;
    switchThumb: string;
    headerBackground: string;
    headerText: string;
}

// Resolved theme provided to components by ThemeContext
export interface Theme {
    mode: ThemeMode;
    colors: ThemeColors;
}

// Visual style variants for 3D icon rendering
// Used by Icon3D component to apply different visual effects
export type Icon3DVariant =
    "default" | "gradient" | "elevated" | "neon" | "glass";

// Icon name mapping for UI elements (navigation, actions, features)
// Maps icon keys to Ionicons names, used by IconContext to provide icons throughout the app
export interface IconMapping {
    home: string;
    search: string;
    settings: string;
    categories: string;
    chevronDown: string;
    chevronUp: string;
    chevronForward: string;
    chevronBack: string;
    close: string;
    textFormat: string;
    share: string;
    star: string;
    info: string;
    refresh: string;
    sun: string;
    moon: string;
    palette: string;
    expand: string;
    collapse: string;
    analytics: string;
    helpCircle: string;
    time: string;
    checkmark: string;
    checkmarkCircle: string;
    play: string;
    trophy: string;
    eye: string;
    bulb: string;
    alertCircle: string;
    trendingUp: string;
    shuffle: string;
    bug: string;
    grid: string;
    flash: string;
    people: string;
    chatbox: string;
    arrowBack: string;
}

// Icon name mapping for question categories from JSON data files
// Maps category keys to Ionicons names, used to display category icons
export interface JsonIconMapping {
    map: string;
    person: string;
    book: string;
    business: string;
    star: string;
    flag: string;
    shield: string;
    people: string;
    cash: string;
    library: string;
    brush: string;
    football: string;
    calendar: string;
    default: string;
}

// Color values for JSON category icons
// Provides consistent colors for each category type in the UI
export interface JsonIconColorMapping {
    map: string;
    person: string;
    book: string;
    business: string;
    star: string;
    flag: string;
    shield: string;
    people: string;
    cash: string;
    library: string;
    brush: string;
    football: string;
    calendar: string;
    default: string;
}
