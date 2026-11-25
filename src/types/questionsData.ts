import type { Ionicons } from "@expo/vector-icons";
import type { Question } from "../welcome/types";

export type IoniconName = keyof typeof Ionicons.glyphMap;

/** A section heading of a chapter; grouping headings have no questions of their own. */
export interface GroupSection {
    readonly id: string;
    readonly title: string;
    readonly level: number;
}

/** A livret chapter, or the personal interview questions. */
export interface QuestionGroup {
    readonly id: string;
    readonly title: string;
    readonly description: string;
    readonly icon: IoniconName;
    /** In livret order; empty for the personal questions. */
    readonly sections: readonly GroupSection[];
    /** In reading order. */
    readonly questions: readonly Question[];
}

export interface QuestionsData {
    readonly groups: readonly QuestionGroup[];
}
