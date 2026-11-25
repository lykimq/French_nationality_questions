import React from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../contexts/ThemeContext";
import FormattedText from "../FormattedText";
import Button from "./Button";

const TITLE_SCALE = 1.25;

interface ScreenHeaderProps {
    title: string;
    subtitle?: string;
    onBack?: () => void;
}

const ScreenHeader: React.FC<ScreenHeaderProps> = ({
    title,
    subtitle,
    onBack,
}) => {
    const { theme } = useTheme();

    return (
        <SafeAreaView
            edges={["top"]}
            style={{
                backgroundColor: theme.colors.background,
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: theme.colors.border,
            }}
        >
            <View style={styles.row}>
                {onBack ? (
                    <Button
                        variant="icon"
                        icon="arrow-back"
                        onPress={onBack}
                        accessibilityLabel="Retour"
                    />
                ) : null}
                <View style={styles.titles}>
                    <FormattedText
                        scale={TITLE_SCALE}
                        style={[styles.title, { color: theme.colors.text }]}
                        numberOfLines={1}
                    >
                        {title}
                    </FormattedText>
                    {subtitle ? (
                        <FormattedText
                            style={{ color: theme.colors.textMuted }}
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
