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
import {
    CHAPTERS_SQL,
    ORDERED_QUESTIONS_SQL,
    SECTION_HEADINGS_SQL,
    type OrderedQuestionRow,
    type SectionHeadingRow,
} from "../../database/repositories/questionRepository";
import type { ChapterRow } from "../../database/types";
import { buildQuestionsData } from "../../shared/utils/dbDataUtils";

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

describe("question groups", () => {
    it("lists chapters in livret order, then the personal questions in file order", () => {
        const db = seededDatabase();
        const sections = db
            .prepare(SECTION_HEADINGS_SQL)
            .all() as SectionHeadingRow[];

        const { groups } = buildQuestionsData(
            db.prepare(CHAPTERS_SQL).all() as ChapterRow[],
            sections,
            db.prepare(ORDERED_QUESTIONS_SQL).all() as OrderedQuestionRow[]
        );

        // Counts per chapter of the Q&A files; 126 personal questions.
        expect(groups.map((g) => [g.id, g.questions.length])).toEqual([
            ["avant_propos", 8],
            ["partie_1", 73],
            ["partie_2", 85],
            ["partie_3", 98],
            ["partie_4", 229],
            ["partie_5", 127],
            ["annexes", 69],
            ["vie_personnelle", 126],
        ]);
        const sectionPosition = new Map(sections.map((s, i) => [s.id, i]));
        const livretPositions = groups
            .flatMap((g) => g.questions)
            .filter((q) => q.sectionId !== undefined)
            .map((q) => sectionPosition.get(q.sectionId as string) as number);
        expect(livretPositions).toEqual(
            [...livretPositions].sort((a, b) => a - b)
        );
        const personal = groups[groups.length - 1].questions;
        expect([personal[0].id, personal[personal.length - 1].id]).toEqual([
            "vpi_l_1",
            "vpi_l_129",
        ]);
    });
});
