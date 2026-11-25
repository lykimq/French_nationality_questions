/**
 * TypeScript interfaces mirroring the SQLite table rows.
 * These are the canonical types used throughout the database layer.
 */

// ─────────────────────────────────────────────────────────────
// Row types (what comes back from the DB)
// ─────────────────────────────────────────────────────────────

export interface CategoryRow {
    readonly id: string;
    readonly title: string;
    readonly icon: string | null;
    readonly description: string | null;
    readonly sort_order: number;
}

export interface SubCategoryRow {
    readonly id: string;
    readonly category_id: string;
    readonly title: string;
    readonly sort_order: number;
}

export interface ChapterRow {
    readonly id: string;
    readonly title: string;
    readonly sort_order: number;
    readonly page_start: number;
    readonly page_end: number;
}

export interface SectionRow {
    readonly id: string;
    readonly chapter_id: string;
    readonly parent_id: string | null;
    readonly level: number;
    readonly title: string;
    /** Set only where the printed heading was relabelled. */
    readonly printed_title: string | null;
    /** NULL for grouping headings that carry no text. */
    readonly body: string | null;
    readonly page_start: number;
    readonly page_end: number;
    readonly sort_order: number;
}

export interface SectionKeywordRow {
    readonly section_id: string;
    readonly keyword: string;
}

/**
 * Source of the question:
 *  - "formation"   → simpler prose summaries (older data)
 *  - "new_livret"  → questions on the 2022 livret (older data)
 *  - "livret_2026" → written from the 2026 livret, linked to a section
 */
export type QuestionSource = "formation" | "new_livret" | "livret_2026";

export interface QuestionRow {
    readonly id: string;
    readonly category_id: string;
    readonly sub_category_id: string | null;
    readonly section_id: string | null;
    readonly question: string;
    readonly explanation: string;
    readonly image_path: string | null;
    readonly source: QuestionSource;
    /** Repository path of the file the question was taken from. */
    readonly source_file: string;
    /** Livret pages; NULL when the source has no page numbers. */
    readonly source_page_start: number | null;
    readonly source_page_end: number | null;
    /** 1 until the question has been checked against the 2026 livret. */
    readonly needs_review: 0 | 1;
    readonly sort_order: number;
    /** SHA-256 hex of the normalized question text. Used to detect duplicates. */
    readonly content_fingerprint: string;
}

export interface DbMetaRow {
    readonly key: string;
    readonly value: string;
}

// ─────────────────────────────────────────────────────────────
// Composed types (joins, enriched for UI consumption)
// ─────────────────────────────────────────────────────────────

/** Category with its sub-categories pre-loaded. */
export interface CategoryWithSubCategories extends CategoryRow {
    readonly subCategories: readonly SubCategoryRow[];
}
