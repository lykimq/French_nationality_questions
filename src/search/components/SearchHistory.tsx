import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { Button, FormattedText } from "../../shared/components";

interface SearchHistoryProps {
    history: readonly string[];
    onSelect: (text: string) => void;
    onClear: () => void;
}

const SearchHistory: React.FC<SearchHistoryProps> = ({
    history,
    onSelect,
    onClear,
}) => {
    const { theme } = useTheme();

    if (history.length === 0) {
        return (
            <FormattedText
                style={[styles.hint, { color: theme.colors.textMuted }]}
            >
                Tapez un mot, un numéro de question ou une année.
            </FormattedText>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <FormattedText
                    style={{ color: theme.colors.textMuted, fontWeight: "600" }}
                >
                    Recherches récentes
                </FormattedText>
                <Button
                    variant="ghost"
                    label="Effacer"
                    accessibilityLabel="Effacer les recherches récentes"
                    onPress={onClear}
                />
            </View>
            {history.map((entry) => (
                <TouchableOpacity
                    key={entry}
                    style={[
                        styles.row,
                        { borderBottomColor: theme.colors.divider },
                    ]}
                    onPress={() => onSelect(entry)}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name="time-outline"
                        size={18}
                        color={theme.colors.textMuted}
                    />
                    <FormattedText
                        style={[styles.entry, { color: theme.colors.text }]}
                        numberOfLines={1}
                    >
                        {entry}
                    </FormattedText>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: 48,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    entry: {
        flex: 1,
    },
    hint: {
        paddingHorizontal: 20,
        paddingTop: 24,
    },
});

export default SearchHistory;
