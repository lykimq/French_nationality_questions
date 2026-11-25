import React from "react";
import { StyleSheet, View, TouchableOpacity } from "react-native";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { FormattedText } from "../../shared/components";
import { getCardContainerStyle } from "../../shared/utils";
import type { ThemePreference } from "../../types";

const OPTIONS: { value: ThemePreference; label: string }[] = [
    { value: "light", label: "Clair" },
    { value: "dark", label: "Sombre" },
    { value: "system", label: "Système" },
];

const ThemeSettings: React.FC = () => {
    const { theme, themePreference, setThemePreference } = useTheme();

    return (
        <View style={[styles.row, getCardContainerStyle(theme)]}>
            <FormattedText style={{ color: theme.colors.text }}>
                Mode d'affichage
            </FormattedText>

            <View
                style={[
                    styles.options,
                    { backgroundColor: theme.colors.background },
                ]}
            >
                {OPTIONS.map(({ value, label }) => {
                    const selected = themePreference === value;
                    return (
                        <TouchableOpacity
                            key={value}
                            style={[
                                styles.option,
                                selected && {
                                    backgroundColor: theme.colors.primary,
                                },
                            ]}
                            onPress={() => setThemePreference(value)}
                            activeOpacity={0.7}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                        >
                            <FormattedText
                                style={{
                                    color: selected
                                        ? theme.colors.buttonText
                                        : theme.colors.textMuted,
                                }}
                            >
                                {label}
                            </FormattedText>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    row: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        gap: 12,
    },
    options: {
        flexDirection: "row",
        borderRadius: 20,
        padding: 3,
    },
    option: {
        flex: 1,
        alignItems: "center",
        paddingVertical: 8,
        borderRadius: 17,
    },
});

export default ThemeSettings;
