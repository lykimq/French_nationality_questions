/**
 * SQLite schema DDL.
 * Increment SCHEMA_VERSION whenever tables are altered so the migration
 * runner in db.ts can apply the right up-migrations.
 */

export const SCHEMA_VERSION = 1;

export const DB_NAME = "french_questions.db";

/**
 * Table creation statements executed in dependency order.
 * All statements are idempotent (IF NOT EXISTS).
 */
export const CREATE_TABLES_SQL: readonly string[] = [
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
    `CREATE TABLE IF NOT EXISTS questions (
        id                  TEXT PRIMARY KEY,
        category_id         TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        sub_category_id     TEXT REFERENCES sub_categories(id) ON DELETE SET NULL,
        question            TEXT NOT NULL,
        explanation         TEXT NOT NULL,
        image_path          TEXT,
        source              TEXT NOT NULL CHECK(source IN ('formation','new_livret','test_civic')),
        question_type       TEXT CHECK(question_type IN ('knowledge','situational') OR question_type IS NULL),
        sort_order          INTEGER NOT NULL DEFAULT 0,
        content_fingerprint TEXT NOT NULL
    )`,

    // Index for fast per-category queries (most common access pattern)
    `CREATE INDEX IF NOT EXISTS idx_questions_category
        ON questions(category_id, source)`,

    // Index for dedup lookups during seeding
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_questions_fingerprint
        ON questions(content_fingerprint)`,

    // ─── Answers (MCQ options for test_civic questions) ───────────────────
    `CREATE TABLE IF NOT EXISTS answers (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
        text        TEXT NOT NULL,
        is_correct  INTEGER NOT NULL DEFAULT 0 CHECK(is_correct IN (0,1))
    )`,

    // Index so we can fetch all answers for a question in one query
    `CREATE INDEX IF NOT EXISTS idx_answers_question
        ON answers(question_id)`,

    // ─── DB metadata ──────────────────────────────────────────────────────
    `CREATE TABLE IF NOT EXISTS db_meta (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
    )`,
];

/** Initial metadata rows inserted once. */
export const INITIAL_META_SQL = `
    INSERT OR IGNORE INTO db_meta (key, value) VALUES
        ('schema_version', '${SCHEMA_VERSION}'),
        ('seeded_at',      ''),
        ('seed_version',   '0')
`;
