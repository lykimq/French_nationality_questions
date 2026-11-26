import { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchCatalog } from "./useSearchCatalog";
import { useData } from "../contexts/DataContext";
import { useDebouncedValue } from "./useDebouncedValue";
import {
    clearStoredSearchHistory,
    loadSearchHistory,
    persistSearchHistory,
} from "../utils/searchHistoryStorage";
import { isNamedBySources, NAMED_FILTER_ID } from "../utils/questionSources";
import {
    searchQuestions,
    type SearchFilters,
    type SearchResultQuestion,
} from "../utils/searchQuestions";

export type { SearchResultQuestion };

const SEARCH_DEBOUNCE_MS = 150;
const MAX_HISTORY_ENTRIES = 8;

export interface SearchChapter {
    readonly id: string;
    readonly title: string;
}

export const useQuestionSearch = () => {
    const catalog = useSearchCatalog();
    const { questionsData } = useData();
    const [query, setQuery] = useState("");
    const [chapterId, setChapterId] = useState<string | null>(null);
    const [history, setHistory] = useState<string[]>([]);

    const trimmedQuery = query.trim();
    const debouncedQuery = useDebouncedValue(trimmedQuery, SEARCH_DEBOUNCE_MS);
    const isSearching = trimmedQuery !== debouncedQuery;

    useEffect(() => {
        let cancelled = false;
        void loadSearchHistory().then((stored) => {
            if (!cancelled) setHistory(stored);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    const chapters: SearchChapter[] = useMemo(
        () => questionsData.groups.map(({ id, title }) => ({ id, title })),
        [questionsData.groups]
    );

    const { results, totalCount } = useMemo(() => {
        if (chapterId === NAMED_FILTER_ID) {
            const named = (
                debouncedQuery
                    ? searchQuestions(catalog, debouncedQuery, {
                          groups: [],
                          searchIn: ["both"],
                      }).results
                    : catalog.allQuestions
            ).filter((question) => isNamedBySources(question.id));
            return { results: named, totalCount: named.length };
        }
        if (!debouncedQuery) return { results: [], totalCount: 0 };
        const filters: SearchFilters = {
            groups: chapterId ? [chapterId] : [],
            searchIn: ["both"],
        };
        return searchQuestions(catalog, debouncedQuery, filters);
    }, [catalog, debouncedQuery, chapterId]);

    const recordSearch = useCallback(
        (text: string) => {
            const entry = text.trim();
            if (!entry) return;
            const next = [entry, ...history.filter((h) => h !== entry)].slice(
                0,
                MAX_HISTORY_ENTRIES
            );
            setHistory(next);
            void persistSearchHistory(next);
        },
        [history]
    );

    const clearHistory = useCallback(() => {
        setHistory([]);
        void clearStoredSearchHistory();
    }, []);

    return {
        query,
        setQuery,
        chapterId,
        setChapterId,
        chapters,
        results,
        totalCount,
        isSearching,
        history,
        recordSearch,
        clearHistory,
    };
};
