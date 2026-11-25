import React from "react";
import { StyleSheet, View } from "react-native";
import { useTextFormatting } from "../../shared/contexts/TextFormattingContext";
import {
    FONT_SIZE_MIN,
    FONT_SIZE_MAX,
    FONT_SIZE_STEP,
} from "../../shared/utils/textFormatting";
import { useTheme } from "../../shared/contexts/ThemeContext";
import {
    Button,
    FormattedText,
    SegmentedControl,
} from "../../shared/components";
import type { LineSpacing } from "../../types";

const LINE_SPACING_OPTIONS: { value: LineSpacing; label: string }[] = [
    { value: "compact", label: "Serré" },
    { value: "normal", label: "Normal" },
    { value: "large", label: "Aéré" },
];

const PREVIEW_TEXT =
    "Le 14 juillet, jour de fête nationale depuis 1880. Il commémore la prise de la Bastille le 14 juillet 1789.";

const TextSettings: React.FC = () => {
    const { theme } = useTheme();
    const { settings, updateFontSize, updateLineSpacing } = useTextFormatting();

    const changeFontSize = (delta: number) =>
        updateFontSize(
            Math.min(
                FONT_SIZE_MAX,
                Math.max(FONT_SIZE_MIN, settings.fontSize + delta)
            )
        );

    return (
        <>
            <View style={styles.sizeRow}>
                <FormattedText
                    style={[styles.label, { color: theme.colors.text }]}
                >
                    Taille du texte : {settings.fontSize}
                </FormattedText>
                <Button
                    variant="ghost"
                    label="A−"
                    accessibilityLabel="Réduire la taille du texte"
                    onPress={() => changeFontSize(-FONT_SIZE_STEP)}
                />
                <Button
                    variant="ghost"
                    label="A+"
                    accessibilityLabel="Augmenter la taille du texte"
                    onPress={() => changeFontSize(FONT_SIZE_STEP)}
                />
            </View>

            <SegmentedControl
                options={LINE_SPACING_OPTIONS}
                value={settings.lineSpacing}
                onChange={updateLineSpacing}
            />

            <FormattedText style={{ color: theme.colors.textSecondary }}>
                {PREVIEW_TEXT}
            </FormattedText>
        </>
    );
};

const styles = StyleSheet.create({
    sizeRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    label: {
        flex: 1,
    },
});

export default TextSettings;
