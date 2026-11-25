/**
 * Question repository — unified, source-agnostic.
 *
 * The database contains questions from several JSON sources, but from the
 * UI's perspective there are only CATEGORIES. The source field is kept as
 * internal metadata for debugging and admin, never to filter what users see.
 *
 *    getQuestionsByCategory(db, categoryId?, subCategoryId?, shuffle?)
 *     → All questions for a category, deduplicated, source-agnostic.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import type { QuestionRow, QuestionSource } from "../types";

// ─────────────────────────────────────────────────────────────────────────────
// 1. Unified content review queries
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns all questions for a category (or sub-category), regardless of source.
 * Deduplication is guaranteed at the DB level via the content_fingerprint index.
 *
 * Questions are ordered by source priority, then sort_order, so that the
 * 2026 livret comes first: livret_2026 > new_livret > formation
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
                   WHEN 'livret_2026' THEN 1
                   WHEN 'new_livret'  THEN 2
                   ELSE 3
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
// 2. Stats / debug queries (source field used here for admin only)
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
