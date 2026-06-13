/**
 * Category repository.
 *
 * All read queries against the `categories` and `sub_categories` tables.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import type {
    CategoryRow,
    SubCategoryRow,
    CategoryWithSubCategories,
} from "../types";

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

export const getSubCategoriesForCategory = async (
    db: SQLiteDatabase,
    categoryId: string
): Promise<readonly SubCategoryRow[]> => {
    return db.getAllAsync<SubCategoryRow>(
        "SELECT * FROM sub_categories WHERE category_id = ? ORDER BY sort_order ASC",
        [categoryId]
    );
};

/**
 * Returns all categories with their sub-categories pre-loaded.
 * Useful for rendering the home/category navigation screen.
 */
export const getAllCategoriesWithSubCategories = async (
    db: SQLiteDatabase
): Promise<readonly CategoryWithSubCategories[]> => {
    const categories = await getAllCategories(db);
    const result: CategoryWithSubCategories[] = [];

    for (const cat of categories) {
        const subCategories = await getSubCategoriesForCategory(db, cat.id);
        result.push({ ...cat, subCategories });
    }

    return result;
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
