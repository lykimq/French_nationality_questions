import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useSearchCatalog } from "./useSearchCatalog";
import { useData } from "../contexts/DataContext";
import { useDebouncedValue } from "./useDebouncedValue";
import {
    loadSearchHistory,
    persistSearchHistory,
} from "../utils/searchHistoryStorage";
import {
    DEFAULT_SEARCH_FILTERS,
    generateSearchSuggestions,
    searchQuestions,
    type GroupCount,
    type SearchFilters,
    type SearchResultQuestion,
    type SearchSuggestion,
} from "../utils/searchQuestions";

export type { SearchFilters, SearchResultQuestion, SearchSuggestion };

export type {
    UseQuestionSearchFeatures,
    UseQuestionSearchOptions,
} from "./searchHookConfig";

export {
    DEFAULT_SEARCH_FEATURES,
    SEARCH_TAB_OPTIONS,
    SEARCH_LIVE_OPTIONS,
    mergeSearchOptions,
} from "./searchHookConfig";

import {
    DEFAULT_SEARCH_FEATURES,
    type UseQuestionSearchFeatures,
    type UseQuestionSearchOptions,
} from "./searchHookConfig";

const SUGGESTIONS_DEBOUNCE_MS = 120;

export const useQuestionSearch = (options: UseQuestionSearchOptions = {}) => {
    const features: Required<UseQuestionSearchFeatures> = {
        ...DEFAULT_SEARCH_FEATURES,
        ...options.features,
    };
    const debounceMs = options.debounceMs ?? 200;
    const suggestionsDebounceMs =
        options.suggestionsDebounceMs ?? SUGGESTIONS_DEBOUNCE_MS;

    const catalog = useSearchCatalog();
    const { questionsData } = useData();
    const [searchQuery, setSearchQuery] = useState("");
    const [searchHistory, setSearchHistory] = useState<string[]>([]);
    const [searchSuggestions, setSearchSuggestions] = useState<
        SearchSuggestion[]
    >([]);
    const [filters, setFilters] = useState<SearchFilters>(
        DEFAULT_SEARCH_FILTERS
    );
    const suggestionsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const historyLoadedRef = useRef(false);

    const debouncedQuery = useDebouncedValue(searchQuery.trim(), debounceMs);
    const isSearching = searchQuery.trim() !== debouncedQuery;

    useEffect(() => {
        if (!features.history) {
            historyLoadedRef.current = false;
            return;
        }

        let cancelled = false;
        historyLoadedRef.current = false;

        void loadSearchHistory().then((stored) => {
            if (!cancelled) {
                setSearchHistory(stored);
                historyLoadedRef.current = true;
            }
        });

        return () => {
            cancelled = true;
        };
    }, [features.history]);

    useEffect(() => {
        if (!features.history || !historyLoadedRef.current) {
            return;
        }
        void persistSearchHistory(searchHistory);
    }, [searchHistory, features.history]);

    const effectiveFilters = features.filters
        ? filters
        : DEFAULT_SEARCH_FILTERS;

    const { searchResults, totalMatchCount } = useMemo(() => {
        if (!debouncedQuery) {
            return { searchResults: [], totalMatchCount: 0 };
        }
        const { results, totalCount } = searchQuestions(
            catalog,
            debouncedQuery,
            effectiveFilters
        );
        return { searchResults: results, totalMatchCount: totalCount };
    }, [catalog, debouncedQuery, effectiveFilters]);

    const availableGroups: GroupCount[] = useMemo(
        () =>
            questionsData.groups.map((g) => ({
                id: g.id,
                title: g.title,
                count: g.questions.length,
            })),
        [questionsData.groups]
    );

    const recordSearchHistory = useCallback((query: string) => {
        const trimmedQuery = query.trim();
        if (!trimmedQuery || !features.history) {
            return;
        }
        setSearchHistory((prev) => {
            if (prev.includes(trimmedQuery)) {
                return prev;
            }
            return [trimmedQuery, ...prev.slice(0, 9)];
        });
    }, [features.history]);

    const performSearch = useCallback(
        (
            query: string,
            appliedFilters: SearchFilters = effectiveFilters,
            searchOptions?: { recordHistory?: boolean }
        ) => {
            const trimmedQuery = query.trim();
            if (trimmedQuery === "") {
                setSearchQuery("");
                return;
            }

            if (features.filters) {
                setFilters(appliedFilters);
            }
            setSearchQuery(trimmedQuery);

            if (searchOptions?.recordHistory) {
                recordSearchHistory(trimmedQuery);
            }
        },
        [effectiveFilters, features.filters, recordSearchHistory]
    );

    const resetFilters = useCallback(() => {
        setFilters(DEFAULT_SEARCH_FILTERS);
    }, []);

    useEffect(() => {
        if (!features.suggestions) {
            return;
        }

        return () => {
            if (suggestionsTimeoutRef.current) {
                clearTimeout(suggestionsTimeoutRef.current);
            }
        };
    }, [features.suggestions]);

    useEffect(() => {
        if (!features.suggestions) {
            return;
        }

        if (suggestionsTimeoutRef.current) {
            clearTimeout(suggestionsTimeoutRef.current);
        }

        if (searchQuery.length < 2) {
            setSearchSuggestions([]);
            return;
        }

        suggestionsTimeoutRef.current = setTimeout(() => {
            setSearchSuggestions(
                generateSearchSuggestions(
                    catalog,
                    searchQuery,
                    availableGroups
                )
            );
        }, suggestionsDebounceMs);

        return () => {
            if (suggestionsTimeoutRef.current) {
                clearTimeout(suggestionsTimeoutRef.current);
            }
        };
    }, [
        searchQuery,
        catalog,
        availableGroups,
        features.suggestions,
        suggestionsDebounceMs,
    ]);

    const getSearchStats = useCallback(() => {
        const totalQuestions = catalog.allQuestions.length;
        const personalQuestions = catalog.allQuestions.filter(
            (q) => q.contentSource === "vie_personnelle"
        ).length;
        const livretQuestions = totalQuestions - personalQuestions;

        return { totalQuestions, livretQuestions, personalQuestions };
    }, [catalog.allQuestions]);

    return {
        searchQuery,
        setSearchQuery,
        searchResults,
        results: searchResults,
        totalMatchCount,
        searchSuggestions,
        filters,
        setFilters,
        searchHistory,
        setSearchHistory,
        availableGroups,
        getSearchStats,
        performSearch,
        resetFilters,
        isSearching,
        catalog,
    };
};
