/**
 * The groups questions are listed and filtered by: one per livret chapter,
 * and one for the personal interview questions.
 */

import type { QuestionSource } from "../../database/types";

export const PERSONAL_GROUP = {
    id: "vie_personnelle",
    title: "Vie personnelle et intégration",
    description: "Votre parcours, votre vie en France et votre intégration",
    icon: "person",
} as const;

/** Returns the group id of a question: its chapter, or the personal group. */
export const groupIdOf = (row: {
    readonly id: string;
    readonly source: QuestionSource;
    readonly chapter_id: string | null;
}): string => {
    if (row.source === "vie_personnelle") return PERSONAL_GROUP.id;
    if (row.chapter_id === null) {
        throw new Error(`Livret question ${row.id} has no chapter`);
    }
    return row.chapter_id;
};
