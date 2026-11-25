import React from "react";
import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { Card, FormattedText } from "../../shared/components";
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
                <View style={[styles.iconCircle, { backgroundColor: color }]}>
                    <Ionicons name={icon} size={18} color="#FFFFFF" />
                </View>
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
    iconCircle: {
        width: ICON_CIRCLE,
        height: ICON_CIRCLE,
        borderRadius: ICON_CIRCLE / 2,
        alignItems: "center",
        justifyContent: "center",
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
