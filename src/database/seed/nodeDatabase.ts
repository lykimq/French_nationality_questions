/**
 * Schema and seed steps of db.ts and seed/index.ts on better-sqlite3, for
 * scripts/seedDatabase.ts and tests. The app never imports this file.
 */

import Database from "better-sqlite3";
import { createHash } from "crypto";
import {
    CREATE_META_TABLE_SQL,
    SELECT_SCHEMA_VERSION_SQL,
    schemaUpgradeSql,
    storedSchemaVersion,
} from "../schema";
import type { SeedRows } from "./plan";
import { seedStatements } from "./statements";

/** Creates or upgrades the schema, as applySchema in db.ts does. */
export const applySchemaSync = (db: Database.Database): void => {
    db.exec(CREATE_META_TABLE_SQL);
    const row = db.prepare(SELECT_SCHEMA_VERSION_SQL).get() as
        { value: string } | undefined;
    for (const sql of schemaUpgradeSql(storedSchemaVersion(row))) {
        db.exec(sql);
    }
};

/** Replaces all content with `rows` in one transaction. */
export const writeSeedSync = (
    db: Database.Database,
    rows: SeedRows,
    seededAt: string
): void => {
    db.transaction(() => {
        for (const { sql, params } of seedStatements(rows, seededAt)) {
            const statement = db.prepare(sql);
            for (const p of params) statement.run(...p);
        }
    })();
};

/** SHA-256 hex digest, the Node counterpart of the app's expo-crypto call. */
export const sha256Hex = async (text: string): Promise<string> =>
    createHash("sha256").update(text).digest("hex");

/** Opens `filename` with foreign keys on, as db.ts does, and seeds `rows`. */
export const openSeededDatabase = (
    filename: string,
    rows: SeedRows,
    seededAt: string
): Database.Database => {
    const db = new Database(filename);
    db.pragma("foreign_keys = ON");
    applySchemaSync(db);
    writeSeedSync(db, rows, seededAt);
    return db;
};
