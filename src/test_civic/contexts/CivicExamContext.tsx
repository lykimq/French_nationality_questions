import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    ReactNode,
    useCallback,
    useMemo,
} from "react";
import { createLogger } from "../../shared/utils/logger";
import { processAllQuestions } from "../../shared/utils/questionUtils";
import { loadCivicExamQuestions } from "../utils/civicExamDataLoader";
import { loadCivicExamQuestionsFromDb } from "../utils/civicExamDbLoader";
import { useDatabase } from "../../shared/contexts/DatabaseContext";
import {
    CivicExamSessionProvider,
    useCivicExamSession,
} from "./CivicExamSessionContext";
import {
    CivicExamProgressProvider,
    useCivicExamProgress,
} from "./CivicExamProgressContext";
import type {
    CivicExamConfig,
    CivicExamQuestion,
    CivicExamResult,
    CivicExamSession,
    CivicExamProgress,
    CivicExamStatistics,
    TestAnswer,
} from "../types";
import type { CivicExamQuestionWithOptions } from "../utils/civicExamQuestionUtils";
import type { TestQuestion } from "../../types";

const logger = createLogger("CivicExamContext");

interface CivicExamContextType {
    currentSession: CivicExamSession | null;
    isExamActive: boolean;
    currentQuestionIndex: number;
    pausedSession: CivicExamSession | null;
    examProgress: CivicExamProgress;
    examStatistics: CivicExamStatistics;
    startExam: (config: CivicExamConfig) => Promise<void>;
    resumeSession: () => Promise<void>;
    abandonPausedSession: () => Promise<void>;
    submitAnswer: (answer: TestAnswer, autoAdvance?: boolean) => Promise<void>;
    goToNextQuestion: () => void;
    finishExam: () => Promise<CivicExamResult>;
    cancelExam: () => void;
    getCurrentQuestion: () => CivicExamQuestion | null;
    getNextQuestion: () => CivicExamQuestion | null;
    getPreviousQuestion: () => CivicExamQuestion | null;
    getIncorrectQuestions: () => CivicExamQuestion[];
    refreshProgress: () => Promise<void>;
    resetProgress: () => Promise<void>;
    isLoading: boolean;
}

const CivicExamContext = createContext<CivicExamContextType | undefined>(
    undefined
);

const CivicExamContextInternal: React.FC<{
    children: ReactNode;
    allProcessedQuestions: ReturnType<typeof processAllQuestions>;
}> = ({ children, allProcessedQuestions }) => {
    const sessionContext = useCivicExamSession();
    const progressContext = useCivicExamProgress();

    const startExam = useCallback(
        async (config: CivicExamConfig): Promise<void> => {
            await sessionContext.startExam(config, allProcessedQuestions);
        },
        [sessionContext, allProcessedQuestions]
    );

    const finishExam = useCallback(async (): Promise<CivicExamResult> => {
        const result = sessionContext.finishExam();
        if (sessionContext.currentSession) {
            return await progressContext.updateProgressFromSession(
                sessionContext.currentSession,
                result
            );
        }
        throw new Error("Cannot finish exam: no active session");
    }, [sessionContext, progressContext]);

    const getIncorrectQuestions = useCallback((): CivicExamQuestion[] => {
        return progressContext.getIncorrectQuestions(allProcessedQuestions);
    }, [progressContext, allProcessedQuestions]);

    const contextValue = useMemo(
        (): CivicExamContextType => ({
            currentSession: sessionContext.currentSession,
            isExamActive: sessionContext.isExamActive,
            currentQuestionIndex: sessionContext.currentQuestionIndex,
            pausedSession: sessionContext.pausedSession,
            examProgress: progressContext.examProgress,
            examStatistics: progressContext.examStatistics,
            startExam,
            resumeSession: sessionContext.resumeSession,
            abandonPausedSession: sessionContext.abandonPausedSession,
            submitAnswer: sessionContext.submitAnswer,
            goToNextQuestion: sessionContext.goToNextQuestion,
            finishExam,
            cancelExam: sessionContext.cancelExam,
            getCurrentQuestion: sessionContext.getCurrentQuestion,
            getNextQuestion: sessionContext.getNextQuestion,
            getPreviousQuestion: sessionContext.getPreviousQuestion,
            getIncorrectQuestions,
            refreshProgress: progressContext.refreshProgress,
            resetProgress: progressContext.resetProgress,
            isLoading: progressContext.isLoading,
        }),
        [
            sessionContext,
            progressContext,
            startExam,
            finishExam,
            getIncorrectQuestions,
        ]
    );

    return (
        <CivicExamContext.Provider value={contextValue}>
            {children}
        </CivicExamContext.Provider>
    );
};

export const CivicExamProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const [civicQuestions, setCivicQuestions] = useState<
        CivicExamQuestionWithOptions[]
    >([]);

    const { db, isDbReady } = useDatabase();

    useEffect(() => {
        const loadQuestions = async () => {
            if (isDbReady && db) {
                // Primary: load from SQLite
                logger.info("Loading civic exam questions from database");
                const dbQuestions = await loadCivicExamQuestionsFromDb(db);
                if (dbQuestions.length > 0) {
                    setCivicQuestions(dbQuestions);
                    return;
                }
                logger.warn(
                    "DB returned no civic questions — falling back to JSON"
                );
            }

            // Fallback: JSON (original path)
            logger.info("Loading civic exam questions from JSON (fallback)");
            loadCivicExamQuestions()
                .then(setCivicQuestions)
                .catch((error) => {
                    logger.warn("Could not load civic exam questions:", error);
                    setCivicQuestions([]);
                });
        };

        loadQuestions();
    }, [isDbReady, db]);

    const allProcessedQuestions = civicQuestions as TestQuestion[];

    return (
        <CivicExamProgressProvider>
            <CivicExamSessionProvider
                allProcessedQuestions={allProcessedQuestions}
            >
                <CivicExamContextInternal
                    allProcessedQuestions={allProcessedQuestions}
                >
                    {children}
                </CivicExamContextInternal>
            </CivicExamSessionProvider>
        </CivicExamProgressProvider>
    );
};

export const useCivicExam = (): CivicExamContextType => {
    const context = useContext(CivicExamContext);
    if (!context) {
        throw new Error("useCivicExam must be used within a CivicExamProvider");
    }
    return context;
};
