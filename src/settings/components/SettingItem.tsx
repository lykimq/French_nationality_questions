import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { FormattedText } from "../../shared/components";
import type { SettingItemProps } from "../../types";

const SettingItem: React.FC<SettingItemProps> = ({
    title,
    subtitle,
    onPress,
}) => {
    const { theme } = useTheme();

    return (
        <TouchableOpacity
            style={styles.row}
            onPress={onPress}
            accessibilityRole="button"
        >
            <View style={styles.text}>
                <FormattedText style={{ color: theme.colors.text }}>
                    {title}
                </FormattedText>
                {subtitle ? (
                    <FormattedText style={{ color: theme.colors.textMuted }}>
                        {subtitle}
                    </FormattedText>
                ) : null}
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
        minHeight: 44,
        gap: 12,
    },
    text: {
        flex: 1,
    },
});

export default SettingItem;
