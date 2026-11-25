import React, { useMemo } from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import FormattedText from "./FormattedText";
import { useTheme } from "../contexts/ThemeContext";
import { useAccent } from "../../theme/AccentContext";
import { ON_FILL } from "../../theme/palette";

const TINT_BACKGROUND_ALPHA = "1F";

export type QuestionNumberBadgeVariant = "list" | "modal";

export interface QuestionNumberBadgeProps {
    value: number | string;
    variant?: QuestionNumberBadgeVariant;
    selected?: boolean;
    style?: ViewStyle;
}

const QuestionNumberBadge: React.FC<QuestionNumberBadgeProps> = ({
    value,
    variant = "list",
    selected = false,
    style,
}) => {
    const { theme } = useTheme();
    const accent = useAccent();
    const displayValue = String(value);
    const isThreeDigits = displayValue.length >= 3;
    const isModal = variant === "modal";

    const containerStyle = useMemo(() => {
        if (isModal) {
            return {
                backgroundColor: selected ? accent.fill : theme.colors.divider,
                minWidth: 36,
                height: 36,
                paddingHorizontal: 8,
                borderRadius: 18,
            };
        }
        return {
            backgroundColor: accent.tint + TINT_BACKGROUND_ALPHA,
            minWidth: 28,
            height: 28,
            paddingHorizontal: 6,
            borderRadius: 14,
        };
    }, [isModal, selected, theme.colors.divider, accent.fill, accent.tint]);

    const textStyle = useMemo(() => {
        if (isModal) {
            return {
                color: selected ? ON_FILL : theme.colors.text,
                fontSize: isThreeDigits ? 11 : 14,
                fontWeight: "600" as const,
            };
        }
        return {
            color: accent.tint,
            fontSize: isThreeDigits ? 10 : 12,
            fontWeight: "bold" as const,
        };
    }, [isModal, isThreeDigits, selected, theme.colors.text, accent.tint]);

    return (
        <View style={[styles.badge, containerStyle, style]}>
            <FormattedText style={textStyle}>{displayValue}</FormattedText>
        </View>
    );
};

const styles = StyleSheet.create({
    badge: {
        justifyContent: "center",
        alignItems: "center",
    },
});

export default QuestionNumberBadge;
