import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { FormattedText } from "../../shared/components";
import type { SearchResultQuestion } from "../../shared/hooks/useQuestionSearch";

const LABEL_SCALE = 0.85;

interface SearchResultRowProps {
    item: SearchResultQuestion;
    onPress: (item: SearchResultQuestion) => void;
}

const SearchResultRow: React.FC<SearchResultRowProps> = ({ item, onPress }) => {
    const { theme } = useTheme();

    return (
        <TouchableOpacity
            style={[styles.row, { borderBottomColor: theme.colors.divider }]}
            onPress={() => onPress(item)}
            activeOpacity={0.7}
        >
            <View style={styles.text}>
                <FormattedText
                    scale={LABEL_SCALE}
                    style={{ color: theme.colors.primary, fontWeight: "600" }}
                    numberOfLines={1}
                >
                    {item.groupTitle}
                </FormattedText>
                <FormattedText
                    style={{ color: theme.colors.text }}
                    numberOfLines={3}
                >
                    {item.question}
                </FormattedText>
            </View>
            <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.colors.textMuted}
            />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    text: {
        flex: 1,
        gap: 2,
    },
});

export default SearchResultRow;
