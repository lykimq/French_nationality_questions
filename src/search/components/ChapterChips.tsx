import React from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { FormattedText } from "../../shared/components";
import type { SearchChapter } from "../../shared/hooks";
import { getChapterAccent } from "../../theme/chapterAccents";
import { ON_FILL } from "../../theme/palette";

const CHIP_TEXT_SCALE = 0.9;
const CHIP_MAX_WIDTH = 240;
const DOT_SIZE = 8;

interface ChapterChipsProps {
    chapters: readonly SearchChapter[];
    selectedId: string | null;
    onSelect: (chapterId: string | null) => void;
}

const ChapterChips: React.FC<ChapterChipsProps> = ({
    chapters,
    selectedId,
    onSelect,
}) => {
    const { theme, themeMode } = useTheme();
    const chips: { id: string | null; title: string }[] = [
        { id: null, title: "Tous" },
        ...chapters,
    ];

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
            keyboardShouldPersistTaps="handled"
            style={styles.scroll}
        >
            {chips.map((chip) => {
                const selected = chip.id === selectedId;
                const { fill, tint } = chip.id
                    ? getChapterAccent(chip.id, themeMode)
                    : {
                          fill: theme.colors.primary,
                          tint: theme.colors.primary,
                      };
                const selectedText = chip.id
                    ? ON_FILL
                    : theme.colors.buttonText;
                const textColor = selected
                    ? selectedText
                    : theme.colors.textSecondary;
                return (
                    <TouchableOpacity
                        key={chip.id ?? "all"}
                        onPress={() => onSelect(chip.id)}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        style={[
                            styles.chip,
                            {
                                backgroundColor: selected
                                    ? fill
                                    : theme.colors.card,
                                borderColor: selected
                                    ? fill
                                    : theme.colors.border,
                            },
                        ]}
                    >
                        {chip.id && !selected ? (
                            <View
                                style={[styles.dot, { backgroundColor: tint }]}
                            />
                        ) : null}
                        <FormattedText
                            scale={CHIP_TEXT_SCALE}
                            numberOfLines={1}
                            style={{
                                color: textColor,
                                fontWeight: selected ? "600" : "400",
                            }}
                        >
                            {chip.title}
                        </FormattedText>
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    scroll: {
        flexGrow: 0,
        flexShrink: 0,
    },
    row: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    chip: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        maxWidth: CHIP_MAX_WIDTH,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 18,
        borderWidth: StyleSheet.hairlineWidth,
    },
    dot: {
        width: DOT_SIZE,
        height: DOT_SIZE,
        borderRadius: DOT_SIZE / 2,
    },
});

export default ChapterChips;
