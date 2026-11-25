/**
 * Rebuilds french_questions.db in the repository root with the rows the app
 * seeds. Run with: npm run seed:db
 */

import { rmSync } from "fs";
import path from "path";
import { DB_NAME } from "../src/database/schema";
import {
    openSeededDatabase,
    sha256Hex,
} from "../src/database/seed/nodeDatabase";
import { buildSeedRows, fingerprintQuestions } from "../src/database/seed/plan";

const DB_PATH = path.join(__dirname, "..", DB_NAME);

const main = async (): Promise<void> => {
    const rows = buildSeedRows(await fingerprintQuestions(sha256Hex));

    // A stale -wal file would be replayed into the new database.
    for (const suffix of ["", "-wal", "-shm"]) {
        rmSync(DB_PATH + suffix, { force: true });
    }
    openSeededDatabase(DB_PATH, rows, new Date().toISOString()).close();
    console.log(
        `Wrote ${DB_PATH}: ${rows.chapters.length} chapters, ` +
            `${rows.sections.length} sections, ${rows.questions.length} questions`
    );
};

main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
});
