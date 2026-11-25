import React from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { Card, FormattedText, IconCircle } from "../../shared/components";
import type { IoniconName } from "../../types";

const ICON_CIRCLE = 32;

interface SettingsSectionProps {
    title: string;
    icon: IoniconName;
    /** Fill of the icon circle; must keep white readable on it. */
    color: string;
    children: React.ReactNode;
}

const SettingsSection: React.FC<SettingsSectionProps> = ({
    title,
    icon,
    color,
    children,
}) => {
    const { theme } = useTheme();

    return (
        <View style={styles.section}>
            <View style={styles.heading}>
                <IconCircle icon={icon} fill={color} size={ICON_CIRCLE} />
                <FormattedText
                    style={[styles.title, { color: theme.colors.text }]}
                >
                    {title}
                </FormattedText>
            </View>
            <Card style={styles.body}>{children}</Card>
        </View>
    );
};

const styles = StyleSheet.create({
    section: {
        marginTop: 24,
        paddingHorizontal: 16,
    },
    heading: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginBottom: 10,
    },
    title: {
        fontWeight: "700",
    },
    body: {
        padding: 12,
        gap: 12,
    },
});

export default SettingsSection;
