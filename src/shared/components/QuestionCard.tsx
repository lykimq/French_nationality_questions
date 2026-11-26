import React, { useState } from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ExplanationView from "./ExplanationView";
import FormattedText from "./FormattedText";
import SpeakButton from "./SpeakButton";
import QuestionNumberBadge from "./QuestionNumberBadge";
import VisualFigure from "./VisualFigure";
import { Card } from "./ui";
import { useTheme } from "../contexts/ThemeContext";
import { useAccent } from "../../theme/AccentContext";
import { QuestionCardProps } from "../../types";
import { isNamedBySources } from "../utils/questionSources";

const QUESTION_SCALE = 1.1;
const LABEL_SCALE = 0.85;

const QuestionCard: React.FC<QuestionCardProps> = ({
    questionId,
    number,
    question,
    explanation,
    alwaysExpanded = false,
}) => {
    const [expanded, setExpanded] = useState(false);
    const { theme } = useTheme();
    const { tint } = useAccent();
    const isExpanded = alwaysExpanded || expanded;

    const questionText = question ?? "";
    const explanationText = explanation ?? "";

    return (
        <Card style={styles.card}>
            <View style={styles.header}>
                <Pressable
                    style={styles.questionPressable}
                    onPress={() => setExpanded(!expanded)}
                    disabled={alwaysExpanded}
                    accessibilityRole={alwaysExpanded ? undefined : "button"}
                >
                    <QuestionNumberBadge value={number} />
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

            {questionId !== undefined && isNamedBySources(questionId) && (
                <View style={styles.namedRow}>
                    <Ionicons name="megaphone-outline" size={14} color={tint} />
                    <FormattedText
                        scale={LABEL_SCALE}
                        style={{ color: tint, fontWeight: "600" }}
                    >
                        Citée par des sources d'entretien
                    </FormattedText>
                </View>
            )}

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
                            style={[styles.label, { color: tint }]}
                        >
                            Réponse
                        </FormattedText>
                        <SpeakButton
                            text={explanationText}
                            accessibilityLabel="Écouter l'explication"
                        />
                    </View>
                    <ExplanationView text={explanationText} />
                    <VisualFigure questionId={questionId} />
                </View>
            )}
        </Card>
    );
};

const styles = StyleSheet.create({
    namedRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 8,
    },
    card: {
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
