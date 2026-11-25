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
