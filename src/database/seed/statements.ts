/**
 * SQL that writes a seed plan, run in one transaction by the app seeder and
 * by scripts/seedDatabase.ts.
 */

import type { SeedRows } from "./plan";

/** Bump when the seeded content changes, so installed apps re-seed. */
export const SEED_VERSION = 3;

export type SeedValue = string | number | null;

export interface SeedStatement {
    readonly sql: string;
    /** One parameter list per execution. */
    readonly params: readonly (readonly SeedValue[])[];
}

/** Children before parents so foreign keys never dangle. */
const CONTENT_TABLES = [
    "section_keywords",
    "questions",
    "sections",
    "chapters",
    "sub_categories",
    "categories",
] as const;

const insertInto = <T extends object>(
    table: string,
    columns: readonly (keyof T & string)[],
    rows: readonly T[]
): SeedStatement => ({
    sql: `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns
        .map(() => "?")
        .join(", ")})`,
    params: rows.map((row) => columns.map((c) => row[c] as SeedValue)),
});

const setMeta = (key: string, value: string): SeedStatement => ({
    sql: "UPDATE db_meta SET value = ? WHERE key = ?",
    params: [[value, key]],
});

/** Returns the statements that replace all content with `rows`. */
export const seedStatements = (
    rows: SeedRows,
    seededAt: string
): SeedStatement[] => [
    ...CONTENT_TABLES.map((table) => ({
        sql: `DELETE FROM ${table}`,
        params: [[]],
    })),
    insertInto(
        "categories",
        ["id", "title", "icon", "description", "sort_order"],
        rows.categories
    ),
    insertInto(
        "sub_categories",
        ["id", "category_id", "title", "sort_order"],
        rows.subCategories
    ),
    insertInto(
        "chapters",
        ["id", "title", "sort_order", "page_start", "page_end"],
        rows.chapters
    ),
    insertInto(
        "sections",
        [
            "id",
            "chapter_id",
            "parent_id",
            "level",
            "title",
            "printed_title",
            "body",
            "page_start",
            "page_end",
            "sort_order",
        ],
        rows.sections
    ),
    insertInto(
        "section_keywords",
        ["section_id", "keyword"],
        rows.sectionKeywords
    ),
    insertInto(
        "questions",
        [
            "id",
            "category_id",
            "sub_category_id",
            "section_id",
            "question",
            "explanation",
            "image_path",
            "source",
            "source_file",
            "source_page_start",
            "source_page_end",
            "needs_review",
            "sort_order",
            "content_fingerprint",
        ],
        rows.questions
    ),
    setMeta("seeded_at", seededAt),
    setMeta("seed_version", String(SEED_VERSION)),
];
