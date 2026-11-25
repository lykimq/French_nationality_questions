/**
 * SQLite schema DDL.
 * Increment SCHEMA_VERSION whenever tables are altered and extend
 * schemaUpgradeSql with the steps from the previous version.
 */

export const SCHEMA_VERSION = 2;

export const DB_NAME = "french_questions.db";

/** The livret PDF has 83 pages; source pages outside this range are typos. */
export const LIVRET_LAST_PAGE = 83;

/**
 * Content tables dropped when upgrading from v1 (v2 has no answers table:
 * the civic exam MCQ was removed). They hold only data
 * seeded from bundled JSON (user progress lives in AsyncStorage), and
 * SQLite cannot ALTER a CHECK constraint, so they are rebuilt and re-seeded.
 * Children before parents so foreign keys never dangle.
 */
export const DROP_CONTENT_TABLES_SQL: readonly string[] = [
    "DROP TABLE IF EXISTS answers",
    "DROP TABLE IF EXISTS questions",
    "DROP TABLE IF EXISTS sub_categories",
    "DROP TABLE IF EXISTS categories",
];

/**
 * Table creation statements executed in dependency order.
 * All statements are idempotent (IF NOT EXISTS).
 */
export const CREATE_TABLES_SQL: readonly string[] = [
    // ─── Livret chapters (parts of the booklet) ───────────────────────────
    `CREATE TABLE IF NOT EXISTS chapters (
        id          TEXT PRIMARY KEY,
        title       TEXT NOT NULL,
        sort_order  INTEGER NOT NULL,
        page_start  INTEGER NOT NULL,
        page_end    INTEGER NOT NULL,
        CHECK (page_start <= page_end)
    )`,

    // ─── Livret sections ──────────────────────────────────────────────────
    // A tree through parent_id. Grouping headings have no text: body IS NULL.
    // printed_title is set only where the title was relabelled.
    `CREATE TABLE IF NOT EXISTS sections (
        id            TEXT PRIMARY KEY,
        chapter_id    TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
        parent_id     TEXT REFERENCES sections(id) ON DELETE CASCADE,
        level         INTEGER NOT NULL,
        title         TEXT NOT NULL,
        printed_title TEXT,
        body          TEXT,
        page_start    INTEGER NOT NULL,
        page_end      INTEGER NOT NULL,
        sort_order    INTEGER NOT NULL,
        CHECK (page_start <= page_end)
    )`,

    `CREATE INDEX IF NOT EXISTS idx_sections_chapter
        ON sections(chapter_id, sort_order)`,

    `CREATE TABLE IF NOT EXISTS section_keywords (
        section_id  TEXT NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
        keyword     TEXT NOT NULL,
        PRIMARY KEY (section_id, keyword)
    )`,

    `CREATE INDEX IF NOT EXISTS idx_section_keywords_keyword
        ON section_keywords(keyword)`,

    // ─── Categories ───────────────────────────────────────────────────────
    `CREATE TABLE IF NOT EXISTS categories (
        id          TEXT PRIMARY KEY,
        title       TEXT NOT NULL,
        icon        TEXT,
        description TEXT,
        sort_order  INTEGER NOT NULL DEFAULT 0
    )`,

    // ─── Sub-categories ───────────────────────────────────────────────────
    `CREATE TABLE IF NOT EXISTS sub_categories (
        id          TEXT PRIMARY KEY,
        category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        title       TEXT NOT NULL,
        sort_order  INTEGER NOT NULL DEFAULT 0
    )`,

    // ─── Questions ────────────────────────────────────────────────────────
    // content_fingerprint is SHA-256(normalise(question_text)).
    // It is the deduplication key across sources.
    // needs_review = 1 marks questions not yet checked against the 2026 livret.
    // The page CHECK spells out IS NOT NULL because SQLite passes a NULL CHECK.
    `CREATE TABLE IF NOT EXISTS questions (
        id                  TEXT PRIMARY KEY,
        category_id         TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        sub_category_id     TEXT REFERENCES sub_categories(id) ON DELETE SET NULL,
        section_id          TEXT REFERENCES sections(id) ON DELETE SET NULL,
        question            TEXT NOT NULL,
        explanation         TEXT NOT NULL,
        image_path          TEXT,
        source              TEXT NOT NULL CHECK(source IN ('formation','new_livret','livret_2026')),
        source_file         TEXT NOT NULL,
        source_page_start   INTEGER,
        source_page_end     INTEGER,
        needs_review        INTEGER NOT NULL DEFAULT 0 CHECK(needs_review IN (0,1)),
        sort_order          INTEGER NOT NULL DEFAULT 0,
        content_fingerprint TEXT NOT NULL,
        CHECK (
            (source_page_start IS NULL AND source_page_end IS NULL)
            OR (source_page_start IS NOT NULL
                AND source_page_end IS NOT NULL
                AND source_page_start >= 1
                AND source_page_start <= source_page_end
                AND source_page_end <= ${LIVRET_LAST_PAGE})
        )
    )`,

    `CREATE INDEX IF NOT EXISTS idx_questions_section
        ON questions(section_id)`,

    // Index for fast per-category queries (most common access pattern)
    `CREATE INDEX IF NOT EXISTS idx_questions_category
        ON questions(category_id, source)`,

    // Index for dedup lookups during seeding
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_questions_fingerprint
        ON questions(content_fingerprint)`,
];

/** Created before the other tables: it holds the stored schema version. */
export const CREATE_META_TABLE_SQL = `CREATE TABLE IF NOT EXISTS db_meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
)`;

/** Seed metadata rows inserted once; schema_version is set by the upgrade. */
const INITIAL_META_SQL = `
    INSERT OR IGNORE INTO db_meta (key, value) VALUES
        ('seeded_at',      ''),
        ('seed_version',   '0')
`;

export const SELECT_SCHEMA_VERSION_SQL =
    "SELECT value FROM db_meta WHERE key = 'schema_version'";

/** Returns the version in a schema_version row; no row means a new database. */
export const storedSchemaVersion = (
    row: { value: string } | null | undefined
): number => (row ? Number(row.value) : 0);

/** Databases below this version have content tables of an older shape. */
const CONTENT_TABLES_VERSION = 2;

/**
 * Returns the statements that bring a database at `storedVersion` to
 * SCHEMA_VERSION. Run after CREATE_META_TABLE_SQL.
 */
export const schemaUpgradeSql = (storedVersion: number): readonly string[] => {
    if (
        !Number.isInteger(storedVersion) ||
        storedVersion < 0 ||
        storedVersion > SCHEMA_VERSION
    ) {
        throw new Error(
            `Stored schema version ${storedVersion} is not between 0 and ${SCHEMA_VERSION}`
        );
    }
    if (storedVersion === SCHEMA_VERSION) return [];

    const statements: string[] = [];
    if (storedVersion > 0 && storedVersion < CONTENT_TABLES_VERSION) {
        statements.push(
            ...DROP_CONTENT_TABLES_SQL,
            "UPDATE db_meta SET value = '' WHERE key = 'seeded_at'"
        );
    }
    statements.push(
        ...CREATE_TABLES_SQL,
        INITIAL_META_SQL,
        `INSERT OR REPLACE INTO db_meta (key, value) VALUES ('schema_version', '${SCHEMA_VERSION}')`
    );
    return statements;
};
