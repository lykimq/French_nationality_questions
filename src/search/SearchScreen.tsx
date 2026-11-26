import React from "react";
import { FlatList, Keyboard, StyleSheet, View } from "react-native";
import {
    useNavigation,
    useRoute,
    type NavigationProp,
    type ParamListBase,
} from "@react-navigation/native";
import { useData } from "../shared/contexts/DataContext";
import { useTheme } from "../shared/contexts/ThemeContext";
import { FormattedText, ScreenHeader } from "../shared/components";
import { useQuestionSearch, type SearchResultQuestion } from "../shared/hooks";
import { openSearchResult } from "../shared/utils/searchNavigation";
import SearchField from "./components/SearchField";
import ChapterChips from "./components/ChapterChips";
import { NAMED_FILTER_ID } from "../shared/utils/questionSources";
import SearchHistory from "./components/SearchHistory";
import SearchResultRow from "./components/SearchResultRow";

const HOME_STACK_ROUTE = "QuestionSearch";

const countLabel = (shown: number, total: number): string => {
    const label = `${total} résultat${total > 1 ? "s" : ""}`;
    return total > shown ? `${label} (${shown} premiers affichés)` : label;
};

const SearchScreen = () => {
    const { theme } = useTheme();
    const navigation = useNavigation<NavigationProp<ParamListBase>>();
    const route = useRoute();
    const { questionsData } = useData();
    const fromHome = route.name === HOME_STACK_ROUTE;

    const {
        query,
        setQuery,
        chapterId,
        setChapterId,
        chapters,
        results,
        totalCount,
        history,
        recordSearch,
        clearHistory,
    } = useQuestionSearch();

    const openResult = (item: SearchResultQuestion) => {
        recordSearch(query);
        Keyboard.dismiss();
        openSearchResult(
            navigation,
            item,
            questionsData,
            fromHome ? "homeStack" : "tabRoot"
        );
    };

    const showResults = query.trim() !== "" || chapterId === NAMED_FILTER_ID;

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: theme.colors.background },
            ]}
        >
            <ScreenHeader
                title="Rechercher"
                onBack={fromHome ? () => navigation.goBack() : undefined}
            />
            <SearchField
                value={query}
                onChangeText={setQuery}
                onSubmit={() => recordSearch(query)}
                autoFocus={fromHome}
            />
            <ChapterChips
                chapters={chapters}
                selectedId={chapterId}
                onSelect={setChapterId}
            />

            {showResults ? (
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <SearchResultRow item={item} onPress={openResult} />
                    )}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.list}
                    ListHeaderComponent={
                        <FormattedText
                            style={[
                                styles.count,
                                { color: theme.colors.textMuted },
                            ]}
                        >
                            {totalCount === 0
                                ? "Aucun résultat"
                                : countLabel(results.length, totalCount)}
                        </FormattedText>
                    }
                />
            ) : (
                <SearchHistory
                    history={history}
                    onSelect={setQuery}
                    onClear={clearHistory}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 24,
    },
    count: {
        paddingVertical: 8,
    },
});

export default SearchScreen;
