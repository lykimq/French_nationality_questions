import type { Question } from "../welcome/types";

/** A section heading of a chapter and the number of questions written from it. */
export interface GroupSection {
    readonly id: string;
    readonly title: string;
    readonly level: number;
    readonly questionCount: number;
}

/** A livret chapter, or the personal interview questions. */
export interface QuestionGroup {
    readonly id: string;
    readonly title: string;
    readonly description: string;
    readonly icon: string;
    /** In livret order; empty for the personal questions. */
    readonly sections: readonly GroupSection[];
    /** In reading order. */
    readonly questions: readonly Question[];
}

export interface QuestionsData {
    readonly groups: readonly QuestionGroup[];
}
