import React from "react";
import { StyleSheet, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { useTextFormatting } from "../../shared/contexts/TextFormattingContext";

interface SearchFieldProps {
    value: string;
    onChangeText: (text: string) => void;
    onSubmit: () => void;
    autoFocus?: boolean;
}

const SearchField: React.FC<SearchFieldProps> = ({
    value,
    onChangeText,
    onSubmit,
    autoFocus = false,
}) => {
    const { theme } = useTheme();
    const { settings } = useTextFormatting();

    return (
        <View
            style={[
                styles.field,
                {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                },
            ]}
        >
            <Ionicons name="search" size={20} color={theme.colors.textMuted} />
            <TextInput
                style={[
                    styles.input,
                    { color: theme.colors.text, fontSize: settings.fontSize },
                ]}
                value={value}
                onChangeText={onChangeText}
                onSubmitEditing={onSubmit}
                placeholder="Question, mot-clé ou numéro"
                placeholderTextColor={theme.colors.textMuted}
                returnKeyType="search"
                autoFocus={autoFocus}
                autoCorrect={false}
                autoCapitalize="none"
                accessibilityLabel="Rechercher une question"
            />
            {value !== "" && (
                <TouchableOpacity
                    onPress={() => onChangeText("")}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityRole="button"
                    accessibilityLabel="Effacer la recherche"
                >
                    <Ionicons
                        name="close-circle"
                        size={20}
                        color={theme.colors.textMuted}
                    />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    field: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginHorizontal: 16,
        marginTop: 12,
        paddingHorizontal: 14,
        minHeight: 48,
        borderRadius: 12,
        borderWidth: StyleSheet.hairlineWidth,
    },
    input: {
        flex: 1,
        paddingVertical: 10,
    },
});

export default SearchField;
