/**
 * Schema v2 creation and the v1 → v2 upgrade, run on an in-memory SQLite.
 */

import Database from "better-sqlite3";
import {
    CREATE_META_TABLE_SQL,
    LIVRET_LAST_PAGE,
    SCHEMA_VERSION,
    SELECT_SCHEMA_VERSION_SQL,
    schemaUpgradeSql,
    storedSchemaVersion,
} from "../../database/schema";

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

// Same steps as applySchema in db.ts, which uses the async expo-sqlite API.
const applySchema = (db: Database.Database): void => {
    db.exec(CREATE_META_TABLE_SQL);
    const row = db.prepare(SELECT_SCHEMA_VERSION_SQL).get() as
        { value: string } | undefined;
    for (const sql of schemaUpgradeSql(storedSchemaVersion(row))) {
        db.exec(sql);
    }
};

const insertQuestion = (
    db: Database.Database,
    pages: [number | null, number | null]
): void => {
    db.prepare(
        `INSERT INTO questions (id, category_id, question, explanation, source,
             source_file, source_page_start, source_page_end, content_fingerprint)
         VALUES (?, 'c', 'Q', 'E', 'livret_2026', 'p-06.md', ?, ?, ?)`
    ).run(`q${pages.join("-")}`, pages[0], pages[1], `fp${pages.join("-")}`);
};

const openWithCategory = (): Database.Database => {
    const db = new Database(":memory:");
    applySchema(db);
    db.exec("INSERT INTO categories (id, title) VALUES ('c', 'C')");
    return db;
};

describe("schema upgrade", () => {
    it("rebuilds v1 content tables and marks the database for re-seed", () => {
        const db = new Database(":memory:");
        db.exec(V1_SQL);

        applySchema(db);
        db.exec("INSERT INTO categories (id, title) VALUES ('c', 'C')");
        insertQuestion(db, [6, 6]);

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
        expect(db.prepare("SELECT id FROM questions").all()).toEqual([
            { id: "q6-6" },
        ]);
    });
});

describe("questions page check", () => {
    it.each([
        [0, 1],
        [7, 6],
        [80, LIVRET_LAST_PAGE + 1],
        [6, null],
    ])("rejects source pages %p-%p", (start, end) => {
        const db = openWithCategory();
        expect(() => insertQuestion(db, [start, end])).toThrow(/CHECK/);
    });

    it("accepts a page range inside the livret or no pages", () => {
        const db = openWithCategory();
        insertQuestion(db, [LIVRET_LAST_PAGE, LIVRET_LAST_PAGE]);
        insertQuestion(db, [null, null]);
        expect(db.prepare("SELECT COUNT(*) AS n FROM questions").get()).toEqual(
            { n: 2 }
        );
    });
});
