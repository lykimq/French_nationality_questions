/**
 * Seeding orchestrator.
 *
 * Runs on first app launch (or when SEED_VERSION is bumped).
 * Checks `db_meta.seeded_at` — if empty, runs all seeders in order.
 *
 * To force a re-seed (e.g. after adding new JSON data), increment
 * SEED_VERSION. The orchestrator compares it to `db_meta.seed_version`.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import { seedCategories } from "./categorySeeder";
import { seedQuestions } from "./questionSeeder";
import { seedAnswers } from "./answerSeeder";
import { createLogger } from "../../shared/utils/logger";

const logger = createLogger("Seeder");

/**
 * Bump this whenever the JSON source data changes significantly.
 * The orchestrator will re-run all seeders when stored seed_version < this.
 */
export const SEED_VERSION = 1;

export const runSeeders = async (db: SQLiteDatabase): Promise<void> => {
    // Check whether seeding is needed
    const seededAtRow = await db.getFirstAsync<{ value: string }>(
        "SELECT value FROM db_meta WHERE key = 'seeded_at'"
    );
    const seedVersionRow = await db.getFirstAsync<{ value: string }>(
        "SELECT value FROM db_meta WHERE key = 'seed_version'"
    );

    const seededAt = seededAtRow?.value ?? "";
    const storedSeedVersion = seedVersionRow
        ? parseInt(seedVersionRow.value, 10)
        : 0;

    const needsSeed = seededAt === "" || storedSeedVersion < SEED_VERSION;

    if (!needsSeed) {
        logger.debug(
            `Seeding skipped — already seeded at ${seededAt} (v${storedSeedVersion})`
        );
        return;
    }

    logger.info(
        `Starting seed (v${storedSeedVersion} → v${SEED_VERSION})...`
    );
    const startMs = Date.now();

    try {
        // Order matters: categories first, then questions (FK), then answers (FK)
        await seedCategories(db);
        await seedQuestions(db);
        await seedAnswers(db);

        const elapsed = Date.now() - startMs;
        const now = new Date().toISOString();

        await db.runAsync(
            "UPDATE db_meta SET value = ? WHERE key = 'seeded_at'",
            [now]
        );
        await db.runAsync(
            "UPDATE db_meta SET value = ? WHERE key = 'seed_version'",
            [String(SEED_VERSION)]
        );

        logger.info(`Seeding complete in ${elapsed}ms`);
    } catch (error) {
        logger.error("Seeding failed", error);
        throw error; // Propagate so the init hook can surface the error
    }
};
