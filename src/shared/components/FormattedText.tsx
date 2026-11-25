import React from "react";
import { Text, StyleSheet } from "react-native";
import { useTextFormatting } from "../contexts/TextFormattingContext";
import { getTextStyles, DEFAULT_TEXT_SETTINGS } from "../utils/textFormatting";
import { FormattedTextProps } from "../../types";

/**
 * Strips fontSize and lineHeight so the user's text settings take precedence.
 */
const stripFontSize = (styleObj: unknown): Record<string, unknown> | null => {
    if (!styleObj || typeof styleObj !== "object") return null;

    const flattened = StyleSheet.flatten(
        styleObj as Parameters<typeof StyleSheet.flatten>[0]
    );
    if (!flattened || typeof flattened !== "object") return null;

    const { fontSize, lineHeight, ...rest } = flattened as Record<
        string,
        unknown
    >;
    return rest;
};

const FormattedText: React.FC<FormattedTextProps> = ({
    children,
    style,
    ...otherProps
}) => {
    let settings;
    try {
        const context = useTextFormatting();
        settings = context.settings;
    } catch {
        settings = DEFAULT_TEXT_SETTINGS;
    }
    const formattedStyles = getTextStyles(settings);

    // Process styles to remove fontSize, allowing user settings to control font size
    const processedStyle = React.useMemo(() => {
        if (!style) return formattedStyles;

        const stripped = Array.isArray(style)
            ? style.map(stripFontSize).filter(Boolean)
            : stripFontSize(style);

        // Merge: component styles first, then user formatting settings (which override)
        return [stripped, formattedStyles].filter(Boolean);
    }, [style, formattedStyles]);

    return (
        <Text style={processedStyle} {...otherProps}>
            {children}
        </Text>
    );
};

export default FormattedText;
