import { useEffect, useMemo, useState } from "react";
import type { SQLiteDatabase } from "expo-sqlite";
import { useDatabase } from "../contexts/DatabaseContext";
import { getSearchCatalogRows } from "../../database/repositories/questionRepository";
import {
    buildSearchCatalog,
    createDefaultSearchFilters,
    type SearchCatalog,
    type SearchFilters,
} from "../utils/searchQuestions";
import { createLogger } from "../utils/logger";

const logger = createLogger("useSearchCatalog");

const EMPTY_CATALOG = buildSearchCatalog([]);

// Both search screens share one catalog per database instead of re-reading it on each mount.
const catalogByDb = new WeakMap<SQLiteDatabase, Promise<SearchCatalog>>();

const loadSearchCatalog = (db: SQLiteDatabase): Promise<SearchCatalog> => {
    let catalog = catalogByDb.get(db);
    if (!catalog) {
        catalog = getSearchCatalogRows(db).then(buildSearchCatalog);
        catalog.catch(() => catalogByDb.delete(db));
        catalogByDb.set(db, catalog);
    }
    return catalog;
};

export const useSearchCatalog = (): {
    catalog: SearchCatalog;
    defaultFilters: SearchFilters;
} => {
    const { db, isDbReady } = useDatabase();
    const [catalog, setCatalog] = useState<SearchCatalog>(EMPTY_CATALOG);

    useEffect(() => {
        if (!isDbReady || !db) {
            return;
        }
        let cancelled = false;
        loadSearchCatalog(db)
            .then((loaded) => {
                if (!cancelled) setCatalog(loaded);
            })
            .catch((error) => {
                logger.error("Failed to load the search catalog:", error);
            });
        return () => {
            cancelled = true;
        };
    }, [db, isDbReady]);

    const defaultFilters = useMemo(
        () => createDefaultSearchFilters(catalog.idRange),
        [catalog.idRange]
    );

    return { catalog, defaultFilters };
};
