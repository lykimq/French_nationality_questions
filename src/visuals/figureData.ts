import visuals from "../data/knowledge/visuals.json";

/** Names of the parts of each figure that a question can highlight. */
export const FIGURE_FOCUS_KEYS = {
    institutions: [
        "citizens",
        "legislative",
        "deputies",
        "senate",
        "executive",
        "president",
        "primeMinister",
        "ministers",
        "judicial",
        "constitutionalCouncil",
    ],
    territorialLevels: [
        "state",
        "regions",
        "departments",
        "communes",
        "intercommunalities",
        "overseas",
    ],
} as const;

export type FigureId = keyof typeof FIGURE_FOCUS_KEYS;

export interface QuestionVisual {
    readonly figure: FigureId;
    readonly focus: readonly string[];
}

/** The figure shown under the answer of each question that has one, by question id. */
export const QUESTION_VISUALS: Readonly<Record<string, QuestionVisual>> =
    visuals as Record<string, QuestionVisual>;
