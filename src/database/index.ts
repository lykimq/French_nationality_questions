/**
 * Public API for the database layer.
 *
 * Import from this barrel rather than individual files to keep
 * import paths stable as the internals evolve.
 *
 * Example:
 *   import { useDatabaseInit, getFlashcardQuestions } from '../database';
 */

// Initialisation
export { useDatabaseInit } from "./useDatabaseInit";
export type { DatabaseInitState } from "./useDatabaseInit";

// Types
export type {
    CategoryRow,
    SubCategoryRow,
    CategoryWithSubCategories,
    QuestionRow,
    AnswerRow,
    QuestionWithAnswers,
    QuestionSource,
    QuestionType,
} from "./types";

// Category repository
export {
    getAllCategories,
    getCategoryById,
    getSubCategoriesForCategory,
    getAllCategoriesWithSubCategories,
    getCategoryQuestionCounts,
} from "./repositories/categoryRepository";

// Question repository
export {
    // Primary unified API (use these)
    getQuestionsByCategory,
    getAllQuestions,
    getCivicExamQuestions,
    // Stats / debug
    getQuestionsBySource,
    getQuestionCountBySource,
    getQuestionCountByCategory,
    getMcqCountByCategory,
    searchQuestions,
    // Deprecated aliases (still work, kept for migration period)
    getFlashcardQuestions,
    getKnowledgeQuestions,
} from "./repositories/questionRepository";
export type { CivicExamQueryConfig } from "./repositories/questionRepository";

// Seed version (for display in settings/debug)
export { SEED_VERSION } from "./seed";
