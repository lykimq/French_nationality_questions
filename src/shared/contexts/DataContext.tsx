import React, {
    createContext,
    useState,
    useContext,
    useEffect,
    useCallback,
    useRef,
} from "react";
import { preloadAllData, preloadImages } from "../utils";
import { loadAllQuestionsFromDb } from "../utils/dbDataUtils";
import { createLogger } from "../utils/logger";
import { isFrenchCategory } from "../utils/typeGuards";
import { getErrorMessage } from "../utils/errorUtils";
import { useDatabase } from "./DatabaseContext";
import type {
    FrenchCategory,
    FrenchQuestionsData,
    DataContextType,
    DataProviderProps,
} from "../../types";

const logger = createLogger("DataContext");

const DataContext = createContext<DataContextType>({
    questionsData: { categories: [] } as FrenchQuestionsData,
    isDataLoading: true,
    dataLoadingError: null,
});

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
    const [questionsData, setQuestionsData] = useState<FrenchQuestionsData>({
        categories: [],
    } as FrenchQuestionsData);
    const [isDataLoading, setIsDataLoading] = useState(true);
    const [dataLoadingError, setDataLoadingError] = useState<string | null>(
        null
    );

    const isMountedRef = useRef(true);
    const { db, isDbReady } = useDatabase();

    // ── JSON fallback path (original logic) ──────────────────────────────────
    const processLivretData = useCallback(
        async (subcategoryData: Record<string, FrenchCategory>) => {
            try {
                const categories = Object.values(
                    subcategoryData
                ) as FrenchCategory[];

                if (!categories.length) {
                    throw new Error(
                        "Invalid data structure: no categories available"
                    );
                }

                const frenchData: FrenchQuestionsData = { categories };

                if (isMountedRef.current) {
                    setQuestionsData(frenchData);
                    preloadImages(frenchData).catch((error) => {
                        logger.warn(
                            "Unexpected error during image preloading (non-critical):",
                            error
                        );
                    });
                }
            } catch (error: unknown) {
                if (isMountedRef.current) {
                    throw error;
                }
            }
        },
        []
    );

    const loadFromJson = useCallback(async () => {
        logger.info("Loading knowledge data from JSON (fallback)");
        const { subcategoryData } = await preloadAllData();

        if (subcategoryData && Object.keys(subcategoryData).length > 0) {
            const validatedData: Record<string, FrenchCategory> = {};
            for (const [key, value] of Object.entries(subcategoryData)) {
                if (isFrenchCategory(value)) {
                    validatedData[key] = value;
                }
            }

            if (Object.keys(validatedData).length > 0) {
                await processLivretData(validatedData);
            } else {
                if (isMountedRef.current) {
                    setDataLoadingError(
                        "Failed to load question data. Invalid data structure."
                    );
                }
            }
        } else {
            if (isMountedRef.current) {
                setDataLoadingError(
                    "Failed to load question data. Please check your connection or Firebase configuration."
                );
            }
        }
    }, [processLivretData]);

    // ── DB path ───────────────────────────────────────────────────────────────
    useEffect(() => {
        const loadInitialData = async () => {
            if (!isMountedRef.current) return;

            setIsDataLoading(true);
            setDataLoadingError(null);

            try {
                if (isDbReady && db) {
                    // ── Primary: load from SQLite (all sources, unified) ───
                    logger.info("Loading unified question data from database");
                    const frenchData = await loadAllQuestionsFromDb(db);

                    if (frenchData.categories.length > 0) {
                        if (isMountedRef.current) {
                            setQuestionsData(frenchData);
                            preloadImages(frenchData).catch((error) => {
                                logger.warn(
                                    "Image preloading error (non-critical):",
                                    error
                                );
                            });
                        }
                    } else {
                        // DB is ready but empty (shouldn't happen after seeding)
                        logger.warn(
                            "DB ready but no knowledge questions found — falling back to JSON"
                        );
                        await loadFromJson();
                    }
                } else {
                    // ── Fallback: DB not ready yet, use JSON ───────────────
                    logger.info("DB not ready yet — loading from JSON");
                    await loadFromJson();
                }
            } catch (error: unknown) {
                if (isMountedRef.current) {
                    setDataLoadingError(getErrorMessage(error));
                }
            } finally {
                if (isMountedRef.current) {
                    setIsDataLoading(false);
                }
            }
        };

        loadInitialData();
    }, [isDbReady, db, loadFromJson]);

    useEffect(() => {
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    return (
        <DataContext.Provider
            value={{
                questionsData,
                isDataLoading,
                dataLoadingError,
            }}
        >
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) {
        throw new Error("useData must be used within a DataProvider");
    }
    return context;
};

export default DataContext;
