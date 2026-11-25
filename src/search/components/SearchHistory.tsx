import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { Button, FormattedText, Illustration } from "../../shared/components";

const ILLUSTRATION_COLORS = ["#5B8DE0", "#1F4E9E"] as const;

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
            <View style={styles.empty}>
                <Illustration
                    icon="search"
                    colors={ILLUSTRATION_COLORS}
                    size={112}
                />
                <FormattedText
                    style={[styles.hint, { color: theme.colors.textMuted }]}
                >
                    Tapez un mot, un numéro de question ou une année.
                </FormattedText>
            </View>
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
    empty: {
        alignItems: "center",
        gap: 16,
        paddingHorizontal: 32,
        paddingTop: 40,
    },
    hint: {
        textAlign: "center",
    },
});

export default SearchHistory;
