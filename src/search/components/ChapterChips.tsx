import React from "react";
import { ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import { useTheme } from "../../shared/contexts/ThemeContext";
import { FormattedText } from "../../shared/components";
import type { SearchChapter } from "../../shared/hooks";

const CHIP_TEXT_SCALE = 0.9;
const CHIP_MAX_WIDTH = 220;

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
    const { theme } = useTheme();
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
                                    ? theme.colors.primary
                                    : theme.colors.card,
                                borderColor: selected
                                    ? theme.colors.primary
                                    : theme.colors.border,
                            },
                        ]}
                    >
                        <FormattedText
                            scale={CHIP_TEXT_SCALE}
                            numberOfLines={1}
                            style={{
                                color: selected
                                    ? theme.colors.buttonText
                                    : theme.colors.textSecondary,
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
    },
    row: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    chip: {
        maxWidth: CHIP_MAX_WIDTH,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 18,
        borderWidth: StyleSheet.hairlineWidth,
    },
});

export default ChapterChips;
