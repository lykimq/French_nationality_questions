import type { IoniconName, ThemeMode } from "../types";

export interface ChapterAccent {
    readonly icon: IoniconName;
    /** Background behind white text. */
    readonly fill: string;
    /** Text or icon color on the card of the current mode. */
    readonly tint: string;
}

interface AccentSource {
    readonly icon: IoniconName;
    readonly fill: string;
    readonly darkTint: string;
}

// Each pair keeps a contrast of at least 4.5:1: white on fill, and the tint on the card.
const ACCENTS: Readonly<Record<string, AccentSource>> = {
    avant_propos: {
        icon: "document-text",
        fill: "#546E7A",
        darkTint: "#90A4AE",
    },
    partie_1: { icon: "flag", fill: "#1F4E9E", darkTint: "#8AB4F8" },
    partie_2: { icon: "business", fill: "#6A1B9A", darkTint: "#CE93D8" },
    partie_3: {
        icon: "shield-checkmark",
        fill: "#C62828",
        darkTint: "#EF9A9A",
    },
    partie_4: { icon: "earth", fill: "#BF360C", darkTint: "#FFAB91" },
    partie_5: { icon: "people", fill: "#2E7D32", darkTint: "#81C784" },
    annexes: { icon: "documents", fill: "#00796B", darkTint: "#4DB6AC" },
    vie_personnelle: { icon: "person", fill: "#AD1457", darkTint: "#F48FB1" },
};

export const getChapterAccent = (
    groupId: string,
    mode: ThemeMode
): ChapterAccent => {
    const source = ACCENTS[groupId];
    if (!source) {
        throw new Error(`No accent color defined for group "${groupId}"`);
    }
    return {
        icon: source.icon,
        fill: source.fill,
        tint: mode === "dark" ? source.darkTint : source.fill,
    };
};

export const CHAPTER_ACCENT_IDS: readonly string[] = Object.keys(ACCENTS);
