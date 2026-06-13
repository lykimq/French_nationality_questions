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
    CREATE_TABLES_SQL,
    DB_NAME,
    INITIAL_META_SQL,
    SCHEMA_VERSION,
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
 * Applies schema migrations in a transaction.
 * Idempotent — safe to call on every launch.
 */
const applySchema = async (db: SQLite.SQLiteDatabase): Promise<void> => {
    await db.withTransactionAsync(async () => {
        // Create all tables
        for (const sql of CREATE_TABLES_SQL) {
            await db.execAsync(sql);
        }
        // Insert default metadata (INSERT OR IGNORE = no-op if already present)
        await db.execAsync(INITIAL_META_SQL);
    });

    // Check persisted schema version
    const metaRow = await db.getFirstAsync<{ value: string }>(
        "SELECT value FROM db_meta WHERE key = 'schema_version'"
    );
    const storedVersion = metaRow ? parseInt(metaRow.value, 10) : 0;

    if (storedVersion < SCHEMA_VERSION) {
        logger.info(
            `Schema migration: v${storedVersion} → v${SCHEMA_VERSION}`
        );
        await runMigrations(db, storedVersion);
        await db.runAsync(
            "UPDATE db_meta SET value = ? WHERE key = 'schema_version'",
            [String(SCHEMA_VERSION)]
        );
    }
};

/**
 * Future migration steps live here.
 * Each case handles upgrading FROM that version to the next.
 */
const runMigrations = async (
    db: SQLite.SQLiteDatabase,
    fromVersion: number
): Promise<void> => {
    // Example skeleton — expand as schema evolves:
    // if (fromVersion < 2) { await db.execAsync("ALTER TABLE questions ADD COLUMN ..."); }
    logger.debug(`No migrations needed from version ${fromVersion}`);
};

/**
 * For testing: reset the singleton so a fresh DB can be opened.
 * Do NOT call in production code.
 */
export const _resetDatabaseForTesting = (): void => {
    _db = null;
};
