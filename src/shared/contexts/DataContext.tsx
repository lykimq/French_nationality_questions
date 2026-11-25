import React, {
    createContext,
    useState,
    useContext,
    useEffect,
    useRef,
} from "react";
import { preloadImages } from "../utils";
import { loadAllQuestionsFromDb } from "../utils/dbDataUtils";
import { createLogger } from "../utils/logger";
import { getErrorMessage } from "../utils/errorUtils";
import { useDatabase } from "./DatabaseContext";
import type {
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
    const { db, isDbReady, dbError } = useDatabase();

    useEffect(() => {
        if (dbError) {
            setDataLoadingError(getErrorMessage(dbError));
            setIsDataLoading(false);
            return;
        }
        // Stay in the loading state until the database is open and seeded.
        if (!isDbReady || !db) return;

        const loadInitialData = async () => {
            setIsDataLoading(true);
            setDataLoadingError(null);

            try {
                logger.info("Loading question data from database");
                const frenchData = await loadAllQuestionsFromDb(db);
                if (frenchData.categories.length === 0) {
                    throw new Error("The database has no questions");
                }
                if (isMountedRef.current) {
                    setQuestionsData(frenchData);
                    preloadImages(frenchData).catch((error) => {
                        logger.warn(
                            "Image preloading error (non-critical):",
                            error
                        );
                    });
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
    }, [isDbReady, db, dbError]);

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
