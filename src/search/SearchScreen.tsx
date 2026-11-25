import { useState, useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../shared/contexts/ThemeContext";
import { FormattedText, AppHeader } from "../shared/components";
import {
    useQuestionSearch,
    SEARCH_TAB_OPTIONS,
} from "../shared/hooks";
import type { SearchSuggestion } from "../shared/utils/searchQuestions";
import { clearStoredSearchHistory } from "../shared/utils/searchHistoryStorage";
import {
    SearchBar,
    SearchSuggestions,
    AdvancedSearchPanel,
    SearchHistory,
    SearchResults,
    SearchStats,
} from "./components";

const SearchScreen = () => {
    const { theme } = useTheme();
    const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestionsDismissed, setSuggestionsDismissed] = useState(false);
    const [pendingSelection, setPendingSelection] = useState<string | null>(
        null
    );
    const selectionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const {
        searchQuery,
        setSearchQuery,
        searchResults,
        totalMatchCount,
        searchSuggestions,
        filters,
        setFilters,
        searchHistory,
        setSearchHistory,
        availableCategories,
        getSearchStats,
        performSearch,
        resetFilters,
        isSearching,
    } = useQuestionSearch(SEARCH_TAB_OPTIONS);

    useEffect(() => {
        const shouldShowSuggestions =
            searchQuery.length >= 2 &&
            searchSuggestions.length > 0 &&
            !suggestionsDismissed;

        setShowSuggestions(shouldShowSuggestions);
    }, [searchQuery, searchSuggestions.length, suggestionsDismissed]);

    useEffect(() => {
        return () => {
            if (selectionTimeoutRef.current) {
                clearTimeout(selectionTimeoutRef.current);
            }
        };
    }, []);

    const clearSearch = () => {
        setSearchQuery("");
        setShowSuggestions(false);
        setSuggestionsDismissed(false);
        setPendingSelection(null);
        if (selectionTimeoutRef.current) {
            clearTimeout(selectionTimeoutRef.current);
        }
        performSearch("");
    };

    const handleSearchChange = (query: string) => {
        setSuggestionsDismissed(false);
        setSearchQuery(query);
        if (pendingSelection) {
            setPendingSelection(null);
        }
    };

    const toggleAdvancedSearch = () => {
        setShowAdvancedSearch(!showAdvancedSearch);
    };


    const applySuggestion = (suggestion: SearchSuggestion) => {
        if (selectionTimeoutRef.current) {
            clearTimeout(selectionTimeoutRef.current);
        }

        setPendingSelection(suggestion.text);
        setSearchQuery(suggestion.text);
        selectionTimeoutRef.current = setTimeout(() => {
            setPendingSelection(null);
            setSuggestionsDismissed(true);
            setShowSuggestions(false);
        }, 200);
    };

    const handleSearch = () => {
        if (searchQuery.trim()) {
            performSearch(searchQuery.trim(), undefined, {
                recordHistory: true,
            });
            setSuggestionsDismissed(true);
            setShowSuggestions(false);
        }
    };

    const clearSearchHistory = () => {
        setSearchHistory([]);
        void clearStoredSearchHistory();
    };

    const { totalQuestions, mainQuestions, historyQuestions } =
        getSearchStats();

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: theme.colors.background },
            ]}
        >
            <AppHeader title="Rechercher" showTricolore={true} />

            <View
                style={[
                    styles.searchContainer,
                    { backgroundColor: theme.colors.background },
                ]}
            >
                <SearchBar
                    searchQuery={searchQuery}
                    onSearchChange={handleSearchChange}
                    onToggleAdvanced={toggleAdvancedSearch}
                    showAdvanced={showAdvancedSearch}
                    onClear={clearSearch}
                    onSearch={handleSearch}
                    isSearching={isSearching}
                />

                {showSuggestions && (
                    <SearchSuggestions
                        suggestions={searchSuggestions}
                        onApplySuggestion={applySuggestion}
                        highlightedSuggestion={pendingSelection}
                    />
                )}

                {showAdvancedSearch && (
                    <AdvancedSearchPanel
                        filters={filters}
                        availableCategories={availableCategories}
                        onFilterChange={setFilters}
                        onResetFilters={resetFilters}
                    />
                )}

                <SearchStats
                    totalQuestions={totalQuestions}
                    mainQuestions={mainQuestions}
                    historyQuestions={historyQuestions}
                    hasActiveFilters={
                        filters.categories.length > 0 ||
                        filters.hasImage !== "all"
                    }
                />
            </View>

            {searchQuery === "" && searchResults.length === 0 && (
                <SearchHistory
                    history={searchHistory}
                    onSelectQuery={(query) => {
                        setSearchQuery(query);
                        performSearch(query, undefined, { recordHistory: true });
                    }}
                    onClearHistory={clearSearchHistory}
                />
            )}

            <SearchResults
                results={searchResults}
                searchQuery={searchQuery}
                totalMatchCount={totalMatchCount}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingBottom: 80,
    },
    searchContainer: {
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
});

export default SearchScreen;
