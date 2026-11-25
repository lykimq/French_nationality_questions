import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { FormattedText } from "../../shared/components";
import type { SearchResultQuestion } from "../../shared/hooks/useQuestionSearch";
import { getChapterAccent } from "../../theme/chapterAccents";

const LABEL_SCALE = 0.85;
const ICON_CIRCLE = 40;

interface SearchResultRowProps {
    item: SearchResultQuestion;
    onPress: (item: SearchResultQuestion) => void;
}

const SearchResultRow: React.FC<SearchResultRowProps> = ({ item, onPress }) => {
    const { theme, themeMode } = useTheme();
    const { icon, fill, tint } = getChapterAccent(item.groupId, themeMode);

    return (
        <TouchableOpacity
            style={[styles.row, { borderBottomColor: theme.colors.divider }]}
            onPress={() => onPress(item)}
            activeOpacity={0.7}
        >
            <View style={[styles.iconCircle, { backgroundColor: fill }]}>
                <Ionicons name={icon} size={20} color="#FFFFFF" />
            </View>
            <View style={styles.text}>
                <FormattedText
                    scale={LABEL_SCALE}
                    style={{ color: tint, fontWeight: "700" }}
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
    iconCircle: {
        width: ICON_CIRCLE,
        height: ICON_CIRCLE,
        borderRadius: ICON_CIRCLE / 2,
        alignItems: "center",
        justifyContent: "center",
    },
    text: {
        flex: 1,
        gap: 2,
    },
});

export default SearchResultRow;
