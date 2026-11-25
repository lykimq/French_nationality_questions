import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createLogger } from "../utils/logger";
import type { ThemeMode, ThemePreference, Theme } from "../../types";
import { palettes } from "../../theme/palette";

interface ThemeContextType {
    theme: Theme;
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

const THEME_STORAGE_KEY = "@french_app_theme";
const THEME_PREFERENCES: readonly ThemePreference[] = [
    "light",
    "dark",
    "system",
];

const logger = createLogger("ThemeContext");

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const [themePreference, setThemePreferenceState] =
        useState<ThemePreference>("system");
    const systemScheme = useColorScheme();
    const themeMode: ThemeMode =
        themePreference === "system"
            ? systemScheme === "dark"
                ? "dark"
                : "light"
            : themePreference;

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

    const setThemePreference = useCallback(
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

    const value: ThemeContextType = useMemo(
        () => ({
            theme: { mode: themeMode, colors: palettes[themeMode] },
            themeMode,
            themePreference,
            setThemePreference,
        }),
        [themeMode, themePreference, setThemePreference]
    );

    return (
        <ThemeContext.Provider value={value}>
            <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
            {children}
        </ThemeContext.Provider>
    );
};

export default ThemeProvider;
