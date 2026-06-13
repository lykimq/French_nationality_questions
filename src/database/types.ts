/**
 * TypeScript interfaces mirroring the SQLite table rows.
 * These are the canonical types used throughout the database layer.
 */

// ─────────────────────────────────────────────────────────────
// Row types (what comes back from the DB)
// ─────────────────────────────────────────────────────────────

export interface CategoryRow {
    readonly id: string;
    readonly title: string;
    readonly icon: string | null;
    readonly description: string | null;
    readonly sort_order: number;
}

export interface SubCategoryRow {
    readonly id: string;
    readonly category_id: string;
    readonly title: string;
    readonly sort_order: number;
}

/**
 * Source of the question. Determines which UI surface can show it:
 *  - "formation"  → flashcard (simpler, accessible prose)
 *  - "new_livret" → question list (denser, official livret text)
 *  - "test_civic" → civic exam MCQ (has associated answer rows)
 */
export type QuestionSource = "formation" | "new_livret" | "test_civic";

/**
 * Question type used inside the civic exam.
 * NULL for formation/new_livret questions.
 */
export type QuestionType = "knowledge" | "situational";

export interface QuestionRow {
    readonly id: string;
    readonly category_id: string;
    readonly sub_category_id: string | null;
    readonly question: string;
    readonly explanation: string;
    readonly image_path: string | null;
    readonly source: QuestionSource;
    readonly question_type: QuestionType | null;
    readonly sort_order: number;
    /** SHA-256 hex of the normalized question text. Used to detect duplicates. */
    readonly content_fingerprint: string;
}

export interface AnswerRow {
    readonly id: number;
    readonly question_id: string;
    readonly text: string;
    readonly is_correct: 0 | 1;
}

export interface DbMetaRow {
    readonly key: string;
    readonly value: string;
}

// ─────────────────────────────────────────────────────────────
// Composed types (joins, enriched for UI consumption)
// ─────────────────────────────────────────────────────────────

/** A question enriched with its MCQ answer options (civic exam). */
export interface QuestionWithAnswers extends QuestionRow {
    readonly answers: readonly AnswerRow[];
}

/** Category with its sub-categories pre-loaded. */
export interface CategoryWithSubCategories extends CategoryRow {
    readonly subCategories: readonly SubCategoryRow[];
}
