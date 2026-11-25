import React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import FormattedText from "./FormattedText";

interface GlobalSearchBarProps {
    onPress: () => void;
}

const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({ onPress }) => {
    const { theme } = useTheme();

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            accessibilityRole="search"
            accessibilityLabel="Rechercher une question"
            style={[
                styles.container,
                {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                },
            ]}
        >
            <Ionicons name="search" size={20} color={theme.colors.textMuted} />
            <FormattedText style={{ color: theme.colors.textMuted }}>
                Rechercher une question
            </FormattedText>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 14,
        minHeight: 48,
        borderRadius: 12,
        borderWidth: StyleSheet.hairlineWidth,
        marginBottom: 20,
    },
});

export default GlobalSearchBar;
