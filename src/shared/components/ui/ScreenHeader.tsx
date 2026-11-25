import React from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import FormattedText from "../FormattedText";
import Button from "./Button";
import LightStatusBar from "./LightStatusBar";

const TITLE_SCALE = 1.25;
const ON_ACCENT = "#FFFFFF";
const ON_ACCENT_MUTED = "rgba(255, 255, 255, 0.85)";

interface ScreenHeaderProps {
    title: string;
    subtitle?: string;
    onBack?: () => void;
    /** Fill color of a colored header; text and back icon turn white. */
    accent?: string;
}

const ScreenHeader: React.FC<ScreenHeaderProps> = ({
    title,
    subtitle,
    onBack,
    accent,
}) => {
    const { theme } = useTheme();
    const titleColor = accent ? ON_ACCENT : theme.colors.text;
    const subtitleColor = accent ? ON_ACCENT_MUTED : theme.colors.textMuted;

    return (
        <SafeAreaView
            edges={["top"]}
            style={
                accent
                    ? { backgroundColor: accent }
                    : {
                          backgroundColor: theme.colors.background,
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: theme.colors.border,
                      }
            }
        >
            {accent ? <LightStatusBar /> : null}
            <View style={styles.row}>
                {onBack ? (
                    <Button
                        variant="icon"
                        icon="arrow-back"
                        color={accent ? ON_ACCENT : undefined}
                        onPress={onBack}
                        accessibilityLabel="Retour"
                    />
                ) : null}
                <View style={styles.titles}>
                    <FormattedText
                        scale={TITLE_SCALE}
                        style={[styles.title, { color: titleColor }]}
                        numberOfLines={1}
                    >
                        {title}
                    </FormattedText>
                    {subtitle ? (
                        <FormattedText
                            style={{ color: subtitleColor }}
                            numberOfLines={1}
                        >
                            {subtitle}
                        </FormattedText>
                    ) : null}
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 8,
        gap: 4,
    },
    titles: {
        flex: 1,
    },
    title: {
        fontWeight: "700",
    },
});

export default ScreenHeader;
