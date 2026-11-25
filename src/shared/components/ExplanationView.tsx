import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../contexts/ThemeContext";
import { parseExplanation } from "../utils/questionUtils";
import FormattedText from "./FormattedText";

interface ExplanationViewProps {
    text: string;
}

const BLOCK_GAP = 12;
const BULLET_GAP = 8;
const MARKER_WIDTH = 18;

const ExplanationView: React.FC<ExplanationViewProps> = ({ text }) => {
    const { theme } = useTheme();
    const blocks = useMemo(() => parseExplanation(text), [text]);

    return (
        <View style={styles.container}>
            {blocks.map((block, blockIndex) =>
                block.type === "paragraph" ? (
                    <FormattedText
                        key={blockIndex}
                        style={{ color: theme.colors.text }}
                    >
                        {block.text}
                    </FormattedText>
                ) : (
                    <View key={blockIndex} style={styles.bullets}>
                        {block.items.map((item, itemIndex) => (
                            <View key={itemIndex} style={styles.bullet}>
                                <FormattedText
                                    style={[
                                        styles.marker,
                                        { color: theme.colors.primary },
                                    ]}
                                >
                                    •
                                </FormattedText>
                                <FormattedText
                                    style={[
                                        styles.bulletText,
                                        { color: theme.colors.text },
                                    ]}
                                >
                                    {item.lead ? (
                                        <FormattedText
                                            style={{
                                                color: theme.colors.primary,
                                                fontWeight: "700",
                                            }}
                                        >
                                            {item.lead} :{" "}
                                        </FormattedText>
                                    ) : null}
                                    {item.text}
                                </FormattedText>
                            </View>
                        ))}
                    </View>
                )
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        gap: BLOCK_GAP,
    },
    bullets: {
        gap: BULLET_GAP,
    },
    bullet: {
        flexDirection: "row",
    },
    marker: {
        width: MARKER_WIDTH,
    },
    bulletText: {
        flex: 1,
    },
});

export default ExplanationView;
