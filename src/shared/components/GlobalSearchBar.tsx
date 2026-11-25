import React from "react";
import { StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import FormattedText from "./FormattedText";
import { Card } from "./ui";

interface GlobalSearchBarProps {
    onPress: () => void;
}

const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({ onPress }) => {
    const { theme } = useTheme();

    return (
        <Card
            onPress={onPress}
            accessibilityLabel="Rechercher une question"
            style={styles.container}
        >
            <Ionicons name="search" size={20} color={theme.colors.textMuted} />
            <FormattedText style={{ color: theme.colors.textMuted }}>
                Rechercher une question
            </FormattedText>
        </Card>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        minHeight: 48,
        paddingVertical: 12,
        marginBottom: 20,
    },
});

export default GlobalSearchBar;
