import React, { useMemo, useState } from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ExplanationView from "./ExplanationView";
import FormattedText from "./FormattedText";
import SpeakButton from "./SpeakButton";
import QuestionNumberBadge from "./QuestionNumberBadge";
import { useTheme } from "../contexts/ThemeContext";
import { QuestionCardProps } from "../../types";

const QUESTION_SCALE = 1.1;
const LABEL_SCALE = 0.85;

const QuestionCard: React.FC<QuestionCardProps> = ({
    id,
    question,
    explanation,
    alwaysExpanded = false,
}) => {
    const [expanded, setExpanded] = useState(alwaysExpanded);
    const { theme } = useTheme();
    const isExpanded = alwaysExpanded || expanded;

    const displayId = useMemo(() => {
        if (typeof id === "string") {
            const numeric = id.match(/\d+/);
            return numeric ? numeric[0] : id;
        }
        return String(id);
    }, [id]);

    const questionText = question ?? "";
    const explanationText = explanation ?? "";

    return (
        <View
            style={[
                styles.card,
                {
                    backgroundColor: theme.colors.card,
                    borderColor: theme.colors.border,
                },
            ]}
        >
            <View style={styles.header}>
                <Pressable
                    style={styles.questionPressable}
                    onPress={() => setExpanded(!expanded)}
                    disabled={alwaysExpanded}
                    accessibilityRole={alwaysExpanded ? undefined : "button"}
                >
                    <QuestionNumberBadge value={displayId} />
                    <FormattedText
                        scale={QUESTION_SCALE}
                        style={[styles.question, { color: theme.colors.text }]}
                        numberOfLines={isExpanded ? 0 : 2}
                    >
                        {questionText}
                    </FormattedText>
                    {!alwaysExpanded && (
                        <Ionicons
                            name={isExpanded ? "chevron-up" : "chevron-down"}
                            size={20}
                            color={theme.colors.textMuted}
                        />
                    )}
                </Pressable>
                {questionText !== "" && (
                    <SpeakButton
                        text={questionText}
                        accessibilityLabel="Écouter la question"
                    />
                )}
            </View>

            {isExpanded && explanationText !== "" && (
                <View
                    style={[
                        styles.answer,
                        { borderTopColor: theme.colors.divider },
                    ]}
                >
                    <View style={styles.answerHeader}>
                        <FormattedText
                            scale={LABEL_SCALE}
                            style={[
                                styles.label,
                                { color: theme.colors.textMuted },
                            ]}
                        >
                            Réponse
                        </FormattedText>
                        <SpeakButton
                            text={explanationText}
                            accessibilityLabel="Écouter l'explication"
                        />
                    </View>
                    <ExplanationView text={explanationText} />
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 12,
        borderWidth: StyleSheet.hairlineWidth,
        padding: 16,
        marginBottom: 12,
    },
    header: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 8,
    },
    questionPressable: {
        flex: 1,
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
    },
    question: {
        flex: 1,
        fontWeight: "700",
    },
    answer: {
        marginTop: 16,
        paddingTop: 12,
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    answerHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    label: {
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
});

export default QuestionCard;
