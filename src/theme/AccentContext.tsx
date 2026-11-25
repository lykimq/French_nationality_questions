import React, { createContext, useContext, useMemo } from "react";
import { useTheme } from "../shared/contexts/ThemeContext";
import { getChapterAccent, type ChapterAccent } from "./chapterAccents";

const AccentContext = createContext<ChapterAccent | null>(null);

/** The accent of one group in the current mode, for lists that show many groups. */
export const useChapterAccent = (groupId: string): ChapterAccent => {
    const { themeMode } = useTheme();
    return useMemo(
        () => getChapterAccent(groupId, themeMode),
        [groupId, themeMode]
    );
};

/** Gives the screens of one chapter its color through `useAccent`. */
export const AccentProvider: React.FC<{
    groupId: string;
    children: React.ReactNode;
}> = ({ groupId, children }) => {
    const accent = useChapterAccent(groupId);
    return (
        <AccentContext.Provider value={accent}>
            {children}
        </AccentContext.Provider>
    );
};

/** The accent of the chapter around the component. */
export const useAccent = (): ChapterAccent => {
    const accent = useContext(AccentContext);
    if (!accent) {
        throw new Error("useAccent must be used inside an AccentProvider");
    }
    return accent;
};
