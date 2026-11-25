/**
 * DB → existing UI type adapters.
 *
 * Converts SQLite repository rows into the FrenchCategory / FrenchQuestionsData
 * shape that the existing DataContext and all downstream UI components expect.
 *
 * All questions of a category are listed together, whatever their source.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import { getQuestionsByCategory } from "../../database/repositories/questionRepository";
import { getAllCategories } from "../../database/repositories/categoryRepository";
import type { QuestionRow, CategoryRow } from "../../database/types";
import type { FrenchCategory, FrenchQuestionsData } from "../../types/questionsData";

// ─────────────────────────────────────────────────────────────────────────────
// Row → FrenchCategory
// ─────────────────────────────────────────────────────────────────────────────

const rowToFrenchQuestion = (row: QuestionRow) => ({
    id: row.id,
    question: row.question,
    explanation: row.explanation,
});

const buildFrenchCategory = (
    cat: CategoryRow,
    questions: readonly QuestionRow[]
): FrenchCategory => ({
    id: cat.id,
    title: cat.title,
    icon: cat.icon ?? "book",
    description: cat.description ?? "",
    questions: questions.map(rowToFrenchQuestion),
});

// ─────────────────────────────────────────────────────────────────────────────
// Load every question, grouped by category
// ─────────────────────────────────────────────────────────────────────────────

/** Returns every question in the database, grouped by category. */
export const loadAllQuestionsFromDb = async (
    db: SQLiteDatabase
): Promise<FrenchQuestionsData> => {
    const categories = await getAllCategories(db);
    const frenchCategories: FrenchCategory[] = [];

    for (const cat of categories) {
        // getQuestionsByCategory returns livret questions first, then personal ones
        const questions = await getQuestionsByCategory(db, cat.id);
        if (questions.length > 0) {
            frenchCategories.push(buildFrenchCategory(cat, questions));
        }
    }

    return { categories: frenchCategories };
};
