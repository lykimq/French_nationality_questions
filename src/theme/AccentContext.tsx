import React, { createContext, useContext, useMemo } from "react";
import { useTheme } from "../shared/contexts/ThemeContext";
import { getChapterAccent, type ChapterAccent } from "./chapterAccents";

const AccentContext = createContext<ChapterAccent | null>(null);

/** Gives the screens of one chapter its color through `useAccent`. */
export const AccentProvider: React.FC<{
    groupId: string;
    children: React.ReactNode;
}> = ({ groupId, children }) => {
    const { themeMode } = useTheme();
    const accent = useMemo(
        () => getChapterAccent(groupId, themeMode),
        [groupId, themeMode]
    );
    return (
        <AccentContext.Provider value={accent}>
            {children}
        </AccentContext.Provider>
    );
};

/** The chapter color, or the app primary outside a chapter. */
export const useAccent = (): Pick<ChapterAccent, "fill" | "tint"> => {
    const chapterAccent = useContext(AccentContext);
    const { theme } = useTheme();
    return (
        chapterAccent ?? {
            fill: theme.colors.primary,
            tint: theme.colors.primary,
        }
    );
};
