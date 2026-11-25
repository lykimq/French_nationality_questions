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
 *  - "livret_2026"     → written from the 2026 livret, linked to a section
 *  - "vie_personnelle" → interview questions on the applicant's own life
 */
export type QuestionSource = "livret_2026" | "vie_personnelle";

export interface QuestionRow {
    readonly id: string;
    readonly category_id: string;
    readonly section_id: string | null;
    readonly question: string;
    readonly explanation: string;
    readonly source: QuestionSource;
    /** Repository path of the file the question was taken from. */
    readonly source_file: string;
    /** Livret pages; NULL when the source has no page numbers. */
    readonly source_page_start: number | null;
    readonly source_page_end: number | null;
    readonly sort_order: number;
    /** SHA-256 hex of the normalized question text. Used to detect duplicates. */
    readonly content_fingerprint: string;
}

export interface DbMetaRow {
    readonly key: string;
    readonly value: string;
}
