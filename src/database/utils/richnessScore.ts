/**
 * Richness scorer for deduplication.
 *
 * When two questions share the same content fingerprint (same knowledge,
 * different source), we keep the "richest" version.
 *
 * Richness is scored on a simple additive scale:
 *  +40  Has MCQ answers (test_civic questions — most structured)
 *  +20  Explanation length > 300 chars
 *  +10  Explanation length > 150 chars
 *  +5   Has an image
 *  +2   source === 'new_livret'  (typically denser than formation)
 *  +1   source === 'formation'
 *
 * Higher score wins. In a tie the existing record is kept (stable sort).
 */

import type { QuestionSource } from "../types";

export interface ScoredQuestion {
    readonly question: string;
    readonly explanation: string;
    readonly image_path?: string | null | undefined;
    readonly source: QuestionSource;
    readonly hasAnswers?: boolean; // true if MCQ answers are present
}

export const richnessScore = (q: ScoredQuestion): number => {
    let score = 0;

    if (q.hasAnswers) score += 40;
    if (q.explanation.length > 300) score += 20;
    else if (q.explanation.length > 150) score += 10;
    if (q.image_path) score += 5;
    if (q.source === "test_civic") score += 3;
    if (q.source === "new_livret") score += 2;
    if (q.source === "formation") score += 1;

    return score;
};

/**
 * Given two candidate questions with the same fingerprint, returns the
 * one that should be kept in the database.
 */
export const pickRichest = <A extends ScoredQuestion, B extends ScoredQuestion>(
    a: A,
    b: B
): A | B => {
    return richnessScore(b) > richnessScore(a) ? b : a;
};
