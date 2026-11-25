/**
 * Schema creation and upgrades from v1 to v3, run on an in-memory SQLite.
 */

import Database from "better-sqlite3";
import { LIVRET_LAST_PAGE, SCHEMA_VERSION } from "../../database/schema";
import { applySchemaSync as applySchema } from "../../database/seed/nodeDatabase";

// Questions table as shipped in schema v1 (commit 589649f).
const V1_SQL = `
    CREATE TABLE categories (id TEXT PRIMARY KEY, title TEXT NOT NULL, icon TEXT,
        description TEXT, sort_order INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE questions (
        id TEXT PRIMARY KEY, category_id TEXT NOT NULL REFERENCES categories(id),
        sub_category_id TEXT, question TEXT NOT NULL, explanation TEXT NOT NULL,
        image_path TEXT,
        source TEXT NOT NULL CHECK(source IN ('formation','new_livret','test_civic')),
        question_type TEXT, sort_order INTEGER NOT NULL DEFAULT 0,
        content_fingerprint TEXT NOT NULL);
    CREATE TABLE db_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    INSERT INTO db_meta VALUES ('schema_version','1'), ('seeded_at','2026-06-13'),
        ('seed_version','1');
    INSERT INTO categories VALUES ('c','C',NULL,NULL,0);
    INSERT INTO questions VALUES ('old','c',NULL,'Q','E',NULL,'formation',NULL,0,'fp-old');
`;

// Schema v2 tables that v3 dropped or reshaped (commit 93e98b3).
const V2_SQL = `
    CREATE TABLE categories (id TEXT PRIMARY KEY, title TEXT NOT NULL, icon TEXT,
        description TEXT, sort_order INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE sub_categories (id TEXT PRIMARY KEY, category_id TEXT NOT NULL,
        title TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE questions (
        id TEXT PRIMARY KEY, category_id TEXT NOT NULL REFERENCES categories(id),
        sub_category_id TEXT, section_id TEXT, question TEXT NOT NULL,
        explanation TEXT NOT NULL, image_path TEXT,
        source TEXT NOT NULL CHECK(source IN ('formation','new_livret','livret_2026')),
        source_file TEXT NOT NULL, source_page_start INTEGER, source_page_end INTEGER,
        needs_review INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 0,
        content_fingerprint TEXT NOT NULL);
    CREATE TABLE db_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    INSERT INTO db_meta VALUES ('schema_version','2'), ('seeded_at','2026-11-25'),
        ('seed_version','3');
    INSERT INTO categories VALUES ('c','C',NULL,NULL,0);
    INSERT INTO questions VALUES ('old','c',NULL,NULL,'Q','E',NULL,'formation',
        'f.json',NULL,NULL,1,0,'fp-old');
`;

// Schema v3 questions table, which v4 rebuilt without category_id (commit 544cfe8).
const V3_SQL = `
    CREATE TABLE categories (id TEXT PRIMARY KEY, title TEXT NOT NULL, icon TEXT,
        description TEXT, sort_order INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE questions (
        id TEXT PRIMARY KEY, category_id TEXT NOT NULL REFERENCES categories(id),
        section_id TEXT, question TEXT NOT NULL, explanation TEXT NOT NULL,
        source TEXT NOT NULL CHECK(source IN ('livret_2026','vie_personnelle')),
        source_file TEXT NOT NULL, source_page_start INTEGER, source_page_end INTEGER,
        sort_order INTEGER NOT NULL DEFAULT 0, content_fingerprint TEXT NOT NULL);
    CREATE TABLE db_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    INSERT INTO db_meta VALUES ('schema_version','3'), ('seeded_at','2026-11-25'),
        ('seed_version','4');
    INSERT INTO categories VALUES ('c','C',NULL,NULL,0);
    INSERT INTO questions VALUES ('old','c',NULL,'Q','E','livret_2026',
        'f.json',NULL,NULL,0,'fp-old');
`;

const insertQuestion = (
    db: Database.Database,
    pages: [number | null, number | null]
): void => {
    db.prepare(
        `INSERT INTO questions (id, question, explanation, source,
             source_file, source_page_start, source_page_end, content_fingerprint)
         VALUES (?, 'Q', 'E', 'livret_2026', 'p-06.md', ?, ?, ?)`
    ).run(`q${pages.join("-")}`, pages[0], pages[1], `fp${pages.join("-")}`);
};

const openWithSchema = (): Database.Database => {
    const db = new Database(":memory:");
    applySchema(db);
    return db;
};

describe("schema upgrade", () => {
    it.each([
        ["v1", V1_SQL],
        ["v2", V2_SQL],
        ["v3", V3_SQL],
    ])(
        "rebuilds %s content tables and marks the database for re-seed",
        (_, oldSql) => {
            const db = new Database(":memory:");
            db.exec(oldSql);

            applySchema(db);
            insertQuestion(db, [6, 6]);
            db.prepare(
                `INSERT INTO questions (id, question, explanation, source,
                 source_file, content_fingerprint)
             VALUES ('vp', 'Q2', 'E', 'vie_personnelle', 'v.json', 'fp-vp')`
            ).run();

            const meta = Object.fromEntries(
                (
                    db.prepare("SELECT key, value FROM db_meta").all() as {
                        key: string;
                        value: string;
                    }[]
                ).map((r) => [r.key, r.value])
            );
            expect(meta.schema_version).toBe(String(SCHEMA_VERSION));
            expect(meta.seeded_at).toBe("");
            expect(
                db.prepare("SELECT id FROM questions ORDER BY id").all()
            ).toEqual([{ id: "q6-6" }, { id: "vp" }]);
        }
    );
});

describe("questions page check", () => {
    it.each([
        [0, 1],
        [7, 6],
        [80, LIVRET_LAST_PAGE + 1],
        [6, null],
    ])("rejects source pages %p-%p", (start, end) => {
        const db = openWithSchema();
        expect(() => insertQuestion(db, [start, end])).toThrow(/CHECK/);
    });

    it("accepts a page range inside the livret or no pages", () => {
        const db = openWithSchema();
        insertQuestion(db, [LIVRET_LAST_PAGE, LIVRET_LAST_PAGE]);
        insertQuestion(db, [null, null]);
        expect(db.prepare("SELECT COUNT(*) AS n FROM questions").get()).toEqual(
            { n: 2 }
        );
    });
});
