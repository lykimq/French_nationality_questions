import type { LineSpacing, TextFormattingSettings } from "../../types";

export const FONT_SIZE_MIN = 12;
export const FONT_SIZE_MAX = 24;
export const FONT_SIZE_STEP = 2;

export const LINE_SPACING_FACTORS: Record<LineSpacing, number> = {
    compact: 1.3,
    normal: 1.5,
    large: 1.7,
};

export const DEFAULT_TEXT_SETTINGS: TextFormattingSettings = {
    fontSize: 16,
    lineSpacing: "normal",
};

// Older stored settings only hold fontSize; missing fields take the defaults.
export const parseStoredSettings = (
    raw: string
): TextFormattingSettings | null => {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { fontSize, lineSpacing } = parsed as Record<string, unknown>;
    if (typeof fontSize !== "number") return null;
    return {
        fontSize,
        lineSpacing:
            typeof lineSpacing === "string" &&
            lineSpacing in LINE_SPACING_FACTORS
                ? (lineSpacing as LineSpacing)
                : DEFAULT_TEXT_SETTINGS.lineSpacing,
    };
};

/** `scale` sizes a title or caption relative to the user's body size. */
export const getTextStyles = (settings: TextFormattingSettings, scale = 1) => {
    const fontSize = Math.round(settings.fontSize * scale);
    return {
        fontSize,
        lineHeight: Math.round(
            fontSize * LINE_SPACING_FACTORS[settings.lineSpacing]
        ),
    };
};
