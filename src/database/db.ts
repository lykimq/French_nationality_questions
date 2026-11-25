/**
 * Database initialisation.
 *
 * Opens (or creates) the SQLite database, applies schema migrations,
 * and inserts initial metadata. This module is the single entry point
 * for obtaining a database connection.
 *
 * Usage:
 *   const db = await getDatabase();
 */

import * as SQLite from "expo-sqlite";
import {
    CREATE_META_TABLE_SQL,
    DB_NAME,
    SCHEMA_VERSION,
    schemaUpgradeSql,
} from "./schema";
import { createLogger } from "../shared/utils/logger";

const logger = createLogger("Database");

let _db: SQLite.SQLiteDatabase | null = null;

/**
 * Returns a singleton database connection, initialising the schema
 * on the first call.
 */
export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
    if (_db) return _db;

    logger.info(`Opening database: ${DB_NAME}`);
    const db = await SQLite.openDatabaseAsync(DB_NAME);

    // Enable WAL for better concurrent read performance
    await db.execAsync("PRAGMA journal_mode = WAL;");
    // Enforce foreign key constraints
    await db.execAsync("PRAGMA foreign_keys = ON;");

    await applySchema(db);

    _db = db;
    logger.info("Database ready");
    return db;
};

/**
 * Creates or upgrades the schema in one transaction.
 * Idempotent — safe to call on every launch.
 */
const applySchema = async (db: SQLite.SQLiteDatabase): Promise<void> => {
    await db.withTransactionAsync(async () => {
        await db.execAsync(CREATE_META_TABLE_SQL);
        // A missing row means a new database (version 0).
        const metaRow = await db.getFirstAsync<{ value: string }>(
            "SELECT value FROM db_meta WHERE key = 'schema_version'"
        );
        const storedVersion = metaRow ? Number(metaRow.value) : 0;
        if (storedVersion !== SCHEMA_VERSION) {
            logger.info(
                `Schema migration: v${storedVersion} → v${SCHEMA_VERSION}`
            );
        }
        for (const sql of schemaUpgradeSql(storedVersion)) {
            await db.execAsync(sql);
        }
    });
};

/**
 * For testing: reset the singleton so a fresh DB can be opened.
 * Do NOT call in production code.
 */
export const _resetDatabaseForTesting = (): void => {
    _db = null;
};
