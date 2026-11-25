import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useIcons } from "./IconContext";
import { createLogger } from "../utils/logger";
import type {
    ThemeMode,
    ThemePreference,
    Theme,
    IconMapping,
} from "../../types";
import { palettes } from "../../theme/palette";

interface ThemeContextType {
    theme: Theme & { icons: IconMapping };
    themeMode: ThemeMode;
    themePreference: ThemePreference;
    setThemePreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
};

// Theme provider component
interface ThemeProviderProps {
    children: ReactNode;
}

const THEME_STORAGE_KEY = "@french_app_theme";
const THEME_PREFERENCES: readonly ThemePreference[] = [
    "light",
    "dark",
    "system",
];

const logger = createLogger("ThemeContext");

// Internal theme provider that requires IconContext
const ThemeProviderInternal: React.FC<ThemeProviderProps> = ({ children }) => {
    const [themePreference, setThemePreferenceState] =
        useState<ThemePreference>("system");
    const systemScheme = useColorScheme();
    const themeMode: ThemeMode =
        themePreference === "system"
            ? systemScheme === "dark"
                ? "dark"
                : "light"
            : themePreference;

    // Get icons from IconContext with better error handling
    let icons: IconMapping;

    try {
        const iconContext = useIcons();
        icons = iconContext.icons;
    } catch (error) {
        // Provide fallback icons to prevent runtime errors
        icons = {
            home: "home",
            search: "search",
            settings: "settings",
            categories: "grid",
            chevronDown: "chevron-down",
            chevronUp: "chevron-up",
            chevronForward: "chevron-forward",
            chevronBack: "chevron-back",
            close: "close",
            textFormat: "text",
            share: "share-social",
            star: "star",
            info: "information-circle",
            refresh: "refresh",
            sun: "sunny",
            moon: "moon",
            palette: "color-palette",
            expand: "expand",
            collapse: "contract",
            analytics: "analytics",
            helpCircle: "help-circle",
            time: "time",
            checkmark: "checkmark",
            checkmarkCircle: "checkmark-circle",
            play: "play",
            trophy: "trophy",
            eye: "eye",
            bulb: "bulb",
            alertCircle: "alert-circle",
            trendingUp: "trending-up",
            shuffle: "shuffle",
            bug: "bug",
            grid: "grid",
            flash: "flash",
            people: "people",
            chatbox: "chatbox",
            arrowBack: "arrow-back",
        };
    }

    useEffect(() => {
        const loadTheme = async () => {
            try {
                const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
                if (
                    saved &&
                    THEME_PREFERENCES.includes(saved as ThemePreference)
                ) {
                    setThemePreferenceState(saved as ThemePreference);
                }
            } catch (error) {
                logger.error("Error loading theme:", error);
            }
        };

        loadTheme();
    }, []);

    const setThemePreference = React.useCallback(
        async (preference: ThemePreference) => {
            setThemePreferenceState(preference);
            try {
                await AsyncStorage.setItem(THEME_STORAGE_KEY, preference);
            } catch (error) {
                logger.error("Error saving theme:", error);
            }
        },
        []
    );

    const value: ThemeContextType = React.useMemo(
        () => ({
            theme: {
                mode: themeMode,
                colors: palettes[themeMode],
                icons,
            },
            themeMode,
            themePreference,
            setThemePreference,
        }),
        [themeMode, themePreference, icons, setThemePreference]
    );

    return (
        <ThemeContext.Provider value={value}>
            <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
            {children}
        </ThemeContext.Provider>
    );
};

// Wrapper that ensures IconContext is available
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
    return <ThemeProviderInternal>{children}</ThemeProviderInternal>;
};

export default ThemeProvider;
