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
    historyTimeline: [
        "movenage",
        "ancienRegime",
        "revolution",
        "premiereRepublique",
        "premierEmpire",
        "restauration",
        "monarchieJuillet",
        "deuxiemeRepublique",
        "secondEmpire",
        "troisiemeRepublique",
        "vichy",
        "gouvernementProvisoire",
        "quatriemeRepublique",
        "cinquiemeRepublique",
    ],
    agesLadder: [
        "schoolStart",
        "elementary",
        "middleSchool",
        "highSchool",
        "digital",
        "census",
        "adulthood",
        "volunteerService",
        "majority1974",
    ],
    symbols: [
        "motto",
        "liberty",
        "equality",
        "fraternity",
        "flag",
        "marianne",
        "rooster",
        "anthem",
        "nationalDay",
    ],
    euFlag: ["euFlag"],
    overseasMap: ["total", "departmentsRegions", "specialStatus", "antilles"],
    europeTimeline: [
        "ceca",
        "cee",
        "enlargement1973",
        "maastricht",
        "charter",
        "brexit",
        "members",
    ],
    europeMap: ["founders", "members", "enlargement1973", "brexit"],
    franceMap: [
        "borders",
        "seas",
        "alpes",
        "pyrenees",
        "massifCentral",
        "jura",
        "vosges",
        "loire",
        "seine",
        "garonne",
        "rhone",
        "rhin",
        "cities",
        "prefectures",
    ],
    franceGeography: [
        "overview",
        "borders",
        "seas",
        "mountains",
        "rivers",
        "cities",
        "prefectures",
        "agriculture",
    ],
} as const;

export type FigureId = keyof typeof FIGURE_FOCUS_KEYS;

export interface QuestionVisual {
    readonly figure: FigureId;
    readonly focus: readonly string[];
    /** False highlights the parts without opening their detail lines. */
    readonly expand?: boolean;
}

/** The figure shown under the answer of each question that has one, by question id. */
export const QUESTION_VISUALS: Readonly<Record<string, QuestionVisual>> =
    visuals as Record<string, QuestionVisual>;
