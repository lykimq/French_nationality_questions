/**
 * DB → existing UI type adapters.
 *
 * Converts SQLite repository rows into the FrenchCategory / FrenchQuestionsData
 * shape that the existing DataContext and all downstream UI components expect.
 *
 * Source is irrelevant here — all questions for a category are merged together.
 * Deduplication is guaranteed at the DB level (content_fingerprint unique index).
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
    image: row.image_path ?? null,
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
// Unified load — all sources merged, grouped by category
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Loads ALL questions from the DB (all sources, deduplicated), grouped by
 * the five canonical categories.
 *
 * This is the primary data function for the question list and flashcard screens.
 * There is no source filtering — the user sees one unified knowledge base.
 */
export const loadAllQuestionsFromDb = async (
    db: SQLiteDatabase
): Promise<FrenchQuestionsData> => {
    const categories = await getAllCategories(db);
    const frenchCategories: FrenchCategory[] = [];

    for (const cat of categories) {
        // getQuestionsByCategory returns all sources merged, sorted by richness
        const questions = await getQuestionsByCategory(db, cat.id);
        if (questions.length > 0) {
            frenchCategories.push(buildFrenchCategory(cat, questions));
        }
    }

    return { categories: frenchCategories };
};

// ─────────────────────────────────────────────────────────────────────────────
// Kept for backwards compatibility
// ─────────────────────────────────────────────────────────────────────────────

/** @deprecated Use loadAllQuestionsFromDb — returns same data */
export const loadKnowledgeDataFromDb = loadAllQuestionsFromDb;
/** @deprecated Use loadAllQuestionsFromDb — returns same data */
export const loadFormationDataFromDb = loadAllQuestionsFromDb;
