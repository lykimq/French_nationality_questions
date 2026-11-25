/**
 * DatabaseProvider — wraps the app with a database context.
 *
 * Initialises the SQLite database and seeds it from JSON on first launch.
 * Exposes the `db` instance and `isDbReady` flag to all children via context.
 *
 * Place this at the outermost level of AppProviders so every feature can
 * read from the DB as soon as it is ready.
 */

import React, { createContext, useContext, ReactNode } from "react";
import type { SQLiteDatabase } from "expo-sqlite";
import { useDatabaseInit } from "../../database/useDatabaseInit";

interface DatabaseContextType {
    db: SQLiteDatabase | null;
    isDbReady: boolean;
    dbError: Error | null;
}

const DatabaseContext = createContext<DatabaseContextType>({
    db: null,
    isDbReady: false,
    dbError: null,
});

export const DatabaseProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const { db, isReady, error } = useDatabaseInit();

    return (
        <DatabaseContext.Provider
            value={{ db, isDbReady: isReady, dbError: error }}
        >
            {children}
        </DatabaseContext.Provider>
    );
};

/**
 * Returns the database context. Use `isDbReady` to gate any reads.
 *
 * Example:
 *   const { db, isDbReady } = useDatabase();
 *   if (!isDbReady || !db) return <LoadingScreen />;
 *   const questions = await getQuestionsByCategory(db, categoryId);
 */
export const useDatabase = (): DatabaseContextType => {
    return useContext(DatabaseContext);
};
