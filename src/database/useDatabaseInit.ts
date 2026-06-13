/**
 * useDatabaseInit — React hook for database initialisation.
 *
 * Call this once near the root of the app (e.g., in App.tsx or a root
 * provider). It:
 *  1. Opens the SQLite database
 *  2. Applies schema migrations
 *  3. Runs first-launch seeding
 *
 * Returns `{ db, isReady, error }`.
 *  - `isReady` is false until seeding completes; gate any data reads on this.
 *  - `error` is set if initialisation fails (surface to the user gracefully).
 *
 * Usage:
 *   const { db, isReady, error } = useDatabaseInit();
 */

import { useState, useEffect, useRef } from "react";
import type { SQLiteDatabase } from "expo-sqlite";
import { getDatabase } from "./db";
import { runSeeders } from "./seed";
import { createLogger } from "../shared/utils/logger";

const logger = createLogger("useDatabaseInit");

export interface DatabaseInitState {
    db: SQLiteDatabase | null;
    isReady: boolean;
    error: Error | null;
}

export const useDatabaseInit = (): DatabaseInitState => {
    const [state, setState] = useState<DatabaseInitState>({
        db: null,
        isReady: false,
        error: null,
    });

    // Use a ref to avoid re-running if the hook re-renders during init
    const initStarted = useRef(false);

    useEffect(() => {
        if (initStarted.current) return;
        initStarted.current = true;

        const init = async () => {
            try {
                logger.info("Initialising database...");
                const db = await getDatabase();
                await runSeeders(db);
                logger.info("Database initialisation complete");
                setState({ db, isReady: true, error: null });
            } catch (err) {
                const error =
                    err instanceof Error
                        ? err
                        : new Error(String(err));
                logger.error("Database initialisation failed", error);
                setState({ db: null, isReady: false, error });
            }
        };

        init();
    }, []);

    return state;
};
