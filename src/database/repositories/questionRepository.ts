/**
 * Read queries against the `questions` table.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import type { QuestionRow, QuestionSource } from "../types";

/** Livret questions first, then the personal interview questions. */
const sourcePriorityOrder = (table = ""): string => `ORDER BY
    CASE ${table}source
        WHEN 'livret_2026' THEN 1
        ELSE 2
    END ASC,
    ${table}sort_order ASC`;

/** Returns the questions of one category, livret questions first. */
export const getQuestionsByCategory = async (
    db: SQLiteDatabase,
    categoryId: string
): Promise<readonly QuestionRow[]> =>
    db.getAllAsync<QuestionRow>(
        `SELECT * FROM questions WHERE category_id = ? ${sourcePriorityOrder()}`,
        [categoryId]
    );

/** One question with the titles and keywords the search screen matches on. */
export interface SearchCatalogRow {
    readonly id: string;
    readonly question: string;
    readonly explanation: string;
    readonly source: QuestionSource;
    readonly category_id: string;
    readonly category_title: string;
    readonly section_title: string | null;
    /** Keywords of the question's section, space-separated. */
    readonly keywords: string | null;
}

// Matching runs in memory because SQLite LIKE does not fold accents.
export const SEARCH_CATALOG_SQL = `
    SELECT q.id, q.question, q.explanation, q.source,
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
