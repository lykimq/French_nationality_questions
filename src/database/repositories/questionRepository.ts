/**
 * Question repository - unified, source-agnostic.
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
 * @param categoryId    Optional - omit to get all categories.
 * @param subCategoryId Optional - drill down to a sub-category.
 * @param shuffle       If true, questions are returned in random order.
 */
const sourcePriorityOrder = (table = ""): string => `ORDER BY
    CASE ${table}source
        WHEN 'livret_2026' THEN 1
        WHEN 'new_livret'  THEN 2
        ELSE 3
    END ASC,
    ${table}sort_order ASC`;

export const getQuestionsByCategory = async (
    db: SQLiteDatabase,
    categoryId?: string,
    subCategoryId?: string,
    shuffle = false
): Promise<readonly QuestionRow[]> => {
    const orderClause = shuffle ? "ORDER BY RANDOM()" : sourcePriorityOrder();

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
 * Use only for admin/debug screens - the UI should use getQuestionsByCategory().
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

/** One question with the titles and keywords the search screen matches on. */
export interface SearchCatalogRow {
    readonly id: string;
    readonly question: string;
    readonly explanation: string;
    readonly image_path: string | null;
    readonly source: QuestionSource;
    readonly category_id: string;
    readonly category_title: string;
    readonly section_title: string | null;
    /** Keywords of the question's section, space-separated. */
    readonly keywords: string | null;
}

// Matching runs in memory because SQLite LIKE does not fold accents.
export const SEARCH_CATALOG_SQL = `
    SELECT q.id, q.question, q.explanation, q.image_path, q.source,
           q.category_id, c.title AS category_title,
           s.title AS section_title, k.keywords
    FROM questions q
    JOIN categories c ON c.id = q.category_id
    LEFT JOIN sections s ON s.id = q.section_id
    LEFT JOIN (SELECT section_id, group_concat(keyword, ' ') AS keywords
               FROM section_keywords GROUP BY section_id) k
        ON k.section_id = q.section_id
    ${sourcePriorityOrder("q.")}`;

export const getSearchCatalogRows = async (
    db: SQLiteDatabase
): Promise<readonly SearchCatalogRow[]> =>
    db.getAllAsync<SearchCatalogRow>(SEARCH_CATALOG_SQL);

// ─────────────────────────────────────────────────────────────────────────────
// Kept for backwards compatibility - internally use getQuestionsByCategory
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
