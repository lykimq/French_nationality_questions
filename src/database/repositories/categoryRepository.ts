/**
 * Category repository.
 *
 * All read queries against the `categories` table.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import type { CategoryRow } from "../types";

export const getAllCategories = async (
    db: SQLiteDatabase
): Promise<readonly CategoryRow[]> => {
    return db.getAllAsync<CategoryRow>(
        "SELECT * FROM categories ORDER BY sort_order ASC"
    );
};

export const getCategoryById = async (
    db: SQLiteDatabase,
    id: string
): Promise<CategoryRow | null> => {
    return db.getFirstAsync<CategoryRow>(
        "SELECT * FROM categories WHERE id = ?",
        [id]
    );
};

/**
 * Returns question counts per category, split by source.
 * Used for the home screen stats badges.
 */
export const getCategoryQuestionCounts = async (
    db: SQLiteDatabase
): Promise<
    readonly {
        category_id: string;
        source: string;
        count: number;
    }[]
> => {
    return db.getAllAsync<{ category_id: string; source: string; count: number }>(
        `SELECT category_id, source, COUNT(*) as count
         FROM questions
         GROUP BY category_id, source
         ORDER BY category_id, source`
    );
};
