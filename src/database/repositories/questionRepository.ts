/**
 * Question repository — unified, source-agnostic.
 *
 * The database contains questions from three original JSON sources
 * (formation, new_livret, test_civic), but from the UI's perspective
 * there are only CATEGORIES. The source field is kept as internal metadata
 * for debugging and admin, but never used to filter what the user sees.
 *
 * Two primary access patterns:
 *
 *  1. Content review (flashcard / question list):
 *        getQuestionsByCategory(db, categoryId?, subCategoryId?, shuffle?)
 *     → All questions for a category, deduplicated, source-agnostic.
 *       Questions WITH MCQ answers appear richer (they have explanation + options).
 *
 *  2. Civic exam (MCQ):
 *        getCivicExamQuestions(db, config)
 *     → Only questions that have MCQ answer rows, with shuffled options.
 *       These come from the test_civic source but the filter is on the
 *       presence of answers (JOIN), not on the source column.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import type {
    QuestionRow,
    AnswerRow,
    QuestionWithAnswers,
    QuestionSource,
} from "../types";

// ─────────────────────────────────────────────────────────────────────────────
// Shared helpers
// ─────────────────────────────────────────────────────────────────────────────

const fetchAnswersForQuestion = async (
    db: SQLiteDatabase,
    questionId: string
): Promise<readonly AnswerRow[]> => {
    return db.getAllAsync<AnswerRow>(
        "SELECT * FROM answers WHERE question_id = ? ORDER BY is_correct DESC",
        [questionId]
    );
};

/** Fisher-Yates shuffle (mutates in place, returns the array). */
const shuffleArray = <T>(arr: T[]): T[] => {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};

// ─────────────────────────────────────────────────────────────────────────────
// 1. Unified content review queries
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns all questions for a category (or sub-category), regardless of source.
 * Deduplication is guaranteed at the DB level via the content_fingerprint index.
 *
 * Questions are ordered by sort_order then source priority so that richer
 * entries (which had a higher richness score during seeding) appear first:
 *   test_civic > new_livret > formation
 *
 * @param categoryId    Optional — omit to get all categories.
 * @param subCategoryId Optional — drill down to a sub-category.
 * @param shuffle       If true, questions are returned in random order.
 */
export const getQuestionsByCategory = async (
    db: SQLiteDatabase,
    categoryId?: string,
    subCategoryId?: string,
    shuffle = false
): Promise<readonly QuestionRow[]> => {
    const orderClause = shuffle
        ? "ORDER BY RANDOM()"
        : `ORDER BY
               CASE source
                   WHEN 'test_civic'  THEN 1
                   WHEN 'new_livret'  THEN 2
                   WHEN 'formation'   THEN 3
                   ELSE 4
               END ASC,
               sort_order ASC`;

    if (subCategoryId) {
        return db.getAllAsync<QuestionRow>(
            `SELECT * FROM questions
             WHERE sub_category_id = ?
             ${orderClause}`,
            [subCategoryId]
        );
    }
    if (categoryId) {
        return db.getAllAsync<QuestionRow>(
            `SELECT * FROM questions
             WHERE category_id = ?
             ${orderClause}`,
            [categoryId]
        );
    }
    return db.getAllAsync<QuestionRow>(
        `SELECT * FROM questions ${orderClause}`
    );
};

/**
 * Returns all questions across all categories, grouped by category.
 * Used by screens that render the full content tree.
 */
export const getAllQuestions = async (
    db: SQLiteDatabase
): Promise<readonly QuestionRow[]> => {
    return db.getAllAsync<QuestionRow>(
        `SELECT * FROM questions
         ORDER BY category_id, sort_order ASC`
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. Civic exam queries (questions that have MCQ answers)
// ─────────────────────────────────────────────────────────────────────────────

export interface CivicExamQueryConfig {
    /**
     * Total number of questions to assemble (typically 40 for the real exam).
     */
    totalCount: number;
    /**
     * If provided, only questions belonging to these category IDs are included.
     * If omitted, all five categories are used.
     */
    categoryIds?: readonly string[];
    /**
     * If provided, only questions with this question_type are included.
     * Omit to include both 'knowledge' and 'situational'.
     */
    questionType?: "knowledge" | "situational";
    /**
     * Whether to shuffle the questions before returning.
     * Defaults to true (exam mode).
     */
    shuffle?: boolean;
}

/**
 * Assembles a civic exam question set with their MCQ answers.
 *
 * Filters by questions that have at least one answer row (EXISTS sub-query),
 * NOT by source column — making this future-proof if new MCQ questions are
 * added from a different source.
 *
 * Each question's answer options are shuffled independently.
 * Returns exactly `totalCount` questions, or fewer if the pool is smaller.
 */
export const getCivicExamQuestions = async (
    db: SQLiteDatabase,
    config: CivicExamQueryConfig
): Promise<readonly QuestionWithAnswers[]> => {
    const {
        totalCount,
        categoryIds,
        questionType,
        shuffle = true,
    } = config;

    // Base condition: must have MCQ answers (JOIN-style via EXISTS)
    const conditions: string[] = [
        "EXISTS (SELECT 1 FROM answers WHERE answers.question_id = questions.id)"
    ];
    const params: (string | number)[] = [];

    if (categoryIds && categoryIds.length > 0) {
        const placeholders = categoryIds.map(() => "?").join(", ");
        conditions.push(`category_id IN (${placeholders})`);
        params.push(...categoryIds);
    }

    if (questionType) {
        conditions.push("question_type = ?");
        params.push(questionType);
    }

    const whereClause = conditions.join(" AND ");
    const orderClause = shuffle ? "ORDER BY RANDOM()" : "ORDER BY sort_order ASC";

    const rows = await db.getAllAsync<QuestionRow>(
        `SELECT * FROM questions
         WHERE ${whereClause}
         ${orderClause}
         LIMIT ?`,
        [...params, totalCount]
    );

    // Enrich each question with its MCQ answers (answers shuffled independently)
    const enriched: QuestionWithAnswers[] = await Promise.all(
        rows.map(async (q) => {
            const answers = await fetchAnswersForQuestion(db, q.id);
            const shuffledAnswers = shuffle
                ? shuffleArray([...answers])
                : [...answers];
            return { ...q, answers: shuffledAnswers };
        })
    );

    return enriched;
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. Stats / debug queries (source field used here for admin only)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns all questions for a given source type.
 * Use only for admin/debug screens — the UI should use getQuestionsByCategory().
 */
export const getQuestionsBySource = async (
    db: SQLiteDatabase,
    source: QuestionSource
): Promise<readonly QuestionRow[]> => {
    return db.getAllAsync<QuestionRow>(
        "SELECT * FROM questions WHERE source = ? ORDER BY category_id, sort_order ASC",
        [source]
    );
};

/**
 * Returns total question counts per source and per category.
 * Useful for a database health/debug screen.
 */
export const getQuestionCountBySource = async (
    db: SQLiteDatabase
): Promise<readonly { source: string; count: number }[]> => {
    return db.getAllAsync<{ source: string; count: number }>(
        `SELECT source, COUNT(*) as count
         FROM questions
         GROUP BY source
         ORDER BY source`
    );
};

/**
 * Returns question counts per category (source-agnostic).
 * Useful for displaying badge counts on category cards.
 */
export const getQuestionCountByCategory = async (
    db: SQLiteDatabase
): Promise<readonly { category_id: string; count: number }[]> => {
    return db.getAllAsync<{ category_id: string; count: number }>(
        `SELECT category_id, COUNT(*) as count
         FROM questions
         GROUP BY category_id
         ORDER BY category_id`
    );
};

/**
 * Returns MCQ-capable question counts per category.
 * Useful for showing how many exam questions exist per theme.
 */
export const getMcqCountByCategory = async (
    db: SQLiteDatabase
): Promise<readonly { category_id: string; count: number }[]> => {
    return db.getAllAsync<{ category_id: string; count: number }>(
        `SELECT q.category_id, COUNT(*) as count
         FROM questions q
         WHERE EXISTS (SELECT 1 FROM answers a WHERE a.question_id = q.id)
         GROUP BY q.category_id
         ORDER BY q.category_id`
    );
};

/**
 * Searches questions by keyword across question text and explanation.
 * Case-insensitive (SQLite LIKE is case-insensitive for ASCII).
 * Source-agnostic — searches the full unified question pool.
 */
export const searchQuestions = async (
    db: SQLiteDatabase,
    keyword: string,
    categoryId?: string
): Promise<readonly QuestionRow[]> => {
    const pattern = `%${keyword}%`;
    if (categoryId) {
        return db.getAllAsync<QuestionRow>(
            `SELECT * FROM questions
             WHERE category_id = ? AND (question LIKE ? OR explanation LIKE ?)
             ORDER BY sort_order ASC
             LIMIT 100`,
            [categoryId, pattern, pattern]
        );
    }
    return db.getAllAsync<QuestionRow>(
        `SELECT * FROM questions
         WHERE question LIKE ? OR explanation LIKE ?
         ORDER BY category_id, sort_order ASC
         LIMIT 100`,
        [pattern, pattern]
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Kept for backwards compatibility — internally use getQuestionsByCategory
// ─────────────────────────────────────────────────────────────────────────────

/** @deprecated Use getQuestionsByCategory(db, categoryId, undefined, shuffle) */
export const getFlashcardQuestions = (
    db: SQLiteDatabase,
    categoryId?: string,
    shuffle = false
) => getQuestionsByCategory(db, categoryId, undefined, shuffle);

/** @deprecated Use getQuestionsByCategory(db, categoryId, subCategoryId) */
export const getKnowledgeQuestions = (
    db: SQLiteDatabase,
    categoryId?: string,
    subCategoryId?: string
) => getQuestionsByCategory(db, categoryId, subCategoryId);
