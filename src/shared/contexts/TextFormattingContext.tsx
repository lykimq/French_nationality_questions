import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createLogger } from "../utils/logger";
import {
    DEFAULT_TEXT_SETTINGS,
    parseStoredSettings,
} from "../utils/textFormatting";
import type { LineSpacing, TextFormattingSettings } from "../../types";

const logger = createLogger("TextFormattingContext");

const STORAGE_KEY = "@text_formatting_settings";

interface TextFormattingContextType {
    settings: TextFormattingSettings;
    updateFontSize: (size: number) => void;
    updateLineSpacing: (lineSpacing: LineSpacing) => void;
}

const TextFormattingContext = createContext<
    TextFormattingContextType | undefined
>(undefined);

export const TextFormattingProvider: React.FC<{
    children: React.ReactNode;
}> = ({ children }) => {
    const [settings, setSettings] = useState<TextFormattingSettings>(
        DEFAULT_TEXT_SETTINGS
    );

    useEffect(() => {
        let isMounted = true;

        const loadSettings = async () => {
            try {
                const stored = await AsyncStorage.getItem(STORAGE_KEY);
                if (!stored || !isMounted) return;
                const loaded = parseStoredSettings(stored);
                if (loaded) {
                    setSettings(loaded);
                } else {
                    logger.warn(
                        "Invalid settings format in storage, using defaults"
                    );
                }
            } catch (error) {
                logger.error("Failed to load text formatting settings:", error);
            }
        };

        loadSettings();

        return () => {
            isMounted = false;
        };
    }, []);

    const saveSettings = useCallback(
        async (newSettings: TextFormattingSettings) => {
            setSettings(newSettings);
            try {
                await AsyncStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(newSettings)
                );
            } catch (error) {
                logger.error("Failed to save text formatting settings:", error);
            }
        },
        []
    );

    const updateFontSize = useCallback(
        (fontSize: number) => saveSettings({ ...settings, fontSize }),
        [settings, saveSettings]
    );

    const updateLineSpacing = useCallback(
        (lineSpacing: LineSpacing) =>
            saveSettings({ ...settings, lineSpacing }),
        [settings, saveSettings]
    );

    const value: TextFormattingContextType = {
        settings,
        updateFontSize,
        updateLineSpacing,
    };

    return (
        <TextFormattingContext.Provider value={value}>
            {children}
        </TextFormattingContext.Provider>
    );
};

export const useTextFormatting = () => {
    const context = useContext(TextFormattingContext);
    if (!context) {
        throw new Error(
            "useTextFormatting must be used within a TextFormattingProvider"
        );
    }
    return context;
};
