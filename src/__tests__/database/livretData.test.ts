/**
 * The bundled data seeded through the shared statements into the schema.
 */

import type Database from "better-sqlite3";
import {
    openSeededDatabase,
    sha256Hex,
    writeSeedSync,
} from "../../database/seed/nodeDatabase";
import {
    buildSeedRows,
    fingerprintQuestions,
    type SeedRows,
} from "../../database/seed/plan";

const count = (db: Database.Database, sql: string): number =>
    (db.prepare(sql).get() as { n: number }).n;

let rows: SeedRows;

beforeAll(async () => {
    rows = buildSeedRows(await fingerprintQuestions(sha256Hex));
});

const seededDatabase = (): Database.Database =>
    openSeededDatabase(":memory:", rows, "2026-11-25");

describe("bundled seed data", () => {
    it("holds the 7 chapters and 167 sections of the livret", () => {
        const db = seededDatabase();

        expect(count(db, "SELECT COUNT(*) AS n FROM chapters")).toBe(7);
        expect(count(db, "SELECT COUNT(*) AS n FROM sections")).toBe(167);
        expect(
            count(
                db,
                "SELECT COUNT(*) AS n FROM sections WHERE body IS NOT NULL"
            )
        ).toBe(151);
        expect(db.pragma("foreign_key_check")).toEqual([]);
    });

    it("re-seeds an already seeded database without duplicates", () => {
        const db = seededDatabase();
        const before = count(db, "SELECT COUNT(*) AS n FROM questions");

        writeSeedSync(db, rows, "2026-11-26");

        expect(count(db, "SELECT COUNT(*) AS n FROM questions")).toBe(before);
    });
});
