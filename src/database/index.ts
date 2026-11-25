/**
 * Public API for the database layer.
 *
 * Import from this barrel rather than individual files to keep
 * import paths stable as the internals evolve.
 *
 * Example:
 *   import { useDatabaseInit, getQuestionsByCategory } from '../database';
 */

// Initialisation
export { useDatabaseInit } from "./useDatabaseInit";
export type { DatabaseInitState } from "./useDatabaseInit";

// Types
export type { CategoryRow, QuestionRow, QuestionSource } from "./types";

// Category repository
export {
    getAllCategories,
    getCategoryById,
    getCategoryQuestionCounts,
} from "./repositories/categoryRepository";

// Question repository
export {
    // Primary unified API (use these)
    getQuestionsByCategory,
    getAllQuestions,
    // Stats / debug
    getQuestionsBySource,
    getQuestionCountBySource,
    getQuestionCountByCategory,
    getSearchCatalogRows,
} from "./repositories/questionRepository";

// Seed version (for display in settings/debug)
export { SEED_VERSION } from "./seed/statements";
