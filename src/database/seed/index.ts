/**
 * Seeding orchestrator: on first launch, or when the stored seed_version is
 * below SEED_VERSION, replaces all content tables from the bundled JSON.
 */

import * as Crypto from "expo-crypto";
import type { SQLiteDatabase } from "expo-sqlite";
import { buildSeedRows, fingerprintQuestions } from "./plan";
import { SEED_VERSION, seedStatements } from "./statements";
import { createLogger } from "../../shared/utils/logger";

const logger = createLogger("Seeder");

const sha256 = (text: string): Promise<string> =>
    Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);

const needsSeed = async (db: SQLiteDatabase): Promise<boolean> => {
    const seededAtRow = await db.getFirstAsync<{ value: string }>(
        "SELECT value FROM db_meta WHERE key = 'seeded_at'"
    );
    const seedVersionRow = await db.getFirstAsync<{ value: string }>(
        "SELECT value FROM db_meta WHERE key = 'seed_version'"
    );
    const storedSeedVersion = seedVersionRow
        ? parseInt(seedVersionRow.value, 10)
        : 0;
    return (
        (seededAtRow?.value ?? "") === "" || storedSeedVersion < SEED_VERSION
    );
};

export const runSeeders = async (db: SQLiteDatabase): Promise<void> => {
    if (!(await needsSeed(db))) {
        logger.debug("Seeding skipped — stored seed is current");
        return;
    }

    logger.info(`Starting seed v${SEED_VERSION}...`);
    const startMs = Date.now();
    try {
        const rows = buildSeedRows(await fingerprintQuestions(sha256));
        const statements = seedStatements(rows, new Date().toISOString());
        await db.withTransactionAsync(async () => {
            for (const { sql, params } of statements) {
                const statement = await db.prepareAsync(sql);
                try {
                    for (const p of params)
                        await statement.executeAsync([...p]);
                } finally {
                    await statement.finalizeAsync();
                }
            }
        });
        logger.info(
            `Seeded ${rows.questions.length} questions in ${Date.now() - startMs}ms`
        );
    } catch (error) {
        logger.error("Seeding failed", error);
        throw error; // Propagate so the init hook can surface the error
    }
};
