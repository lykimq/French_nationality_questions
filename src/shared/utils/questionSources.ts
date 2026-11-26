import sources from "../../data/knowledge/question_sources.json";

interface QuestionSourceEntry {
    readonly tier: string;
    readonly testimony: number;
}

const ENTRIES: Readonly<Record<string, QuestionSourceEntry>> = sources;

/** Search filter value for the questions that sources name. */
export const NAMED_FILTER_ID = "named";

/** True when several sources, or an interview testimony, name this question. */
export const isNamedBySources = (questionId: string): boolean => {
    const entry = ENTRIES[questionId];
    return (
        entry !== undefined &&
        (entry.tier === "A" || entry.tier === "B" || entry.testimony > 0)
    );
};
