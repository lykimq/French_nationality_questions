import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { FormattedText } from "../../shared/components";

interface SettingsSectionProps {
    title: string;
    children: React.ReactNode;
}

const SettingsSection: React.FC<SettingsSectionProps> = ({
    title,
    children,
}) => {
    const { theme } = useTheme();

    return (
        <View style={styles.section}>
            <FormattedText
                style={[styles.title, { color: theme.colors.textMuted }]}
            >
                {title}
            </FormattedText>
            <View
                style={[
                    styles.body,
                    {
                        backgroundColor: theme.colors.card,
                        borderColor: theme.colors.border,
                    },
                ]}
            >
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    section: {
        marginTop: 24,
        paddingHorizontal: 16,
    },
    title: {
        fontWeight: "600",
        marginBottom: 8,
        marginLeft: 4,
    },
    body: {
        borderWidth: StyleSheet.hairlineWidth,
        borderRadius: 12,
        padding: 12,
        gap: 12,
    },
});

export default SettingsSection;
