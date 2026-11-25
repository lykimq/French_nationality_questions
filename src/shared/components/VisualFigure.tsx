import React, { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../contexts/ThemeContext";
import { useAccent } from "../../theme/AccentContext";
import { getQuestionFigure } from "../../visuals/registry";
import FormattedText from "./FormattedText";
import { Button } from "./ui";

const LABEL_SCALE = 0.85;

interface VisualFigureProps {
    questionId: string;
}

/** The diagram or map of a question under its answer; a tap opens it full screen. */
const VisualFigure: React.FC<VisualFigureProps> = ({ questionId }) => {
    const { theme } = useTheme();
    const { tint } = useAccent();
    const [zoomed, setZoomed] = useState(false);
    const figure = getQuestionFigure(questionId);

    if (!figure) return null;
    const { Component, title, focus, expand } = figure;

    return (
        <View
            style={[styles.container, { borderTopColor: theme.colors.divider }]}
        >
            <Pressable
                onPress={() => setZoomed(true)}
                accessibilityRole="button"
                accessibilityLabel={`Agrandir le schéma : ${title}`}
                style={styles.pressable}
            >
                <View style={styles.header}>
                    <FormattedText
                        scale={LABEL_SCALE}
                        style={[styles.label, { color: tint }]}
                    >
                        Schéma : {title}
                    </FormattedText>
                    <Ionicons
                        name="expand"
                        size={18}
                        color={theme.colors.textMuted}
                    />
                </View>
                <Component focus={focus} expand={expand} />
            </Pressable>

            <Modal
                visible={zoomed}
                animationType="fade"
                onRequestClose={() => setZoomed(false)}
            >
                <SafeAreaView
                    style={[
                        styles.modal,
                        { backgroundColor: theme.colors.background },
                    ]}
                >
                    <View style={styles.modalHeader}>
                        <FormattedText
                            style={[
                                styles.modalTitle,
                                { color: theme.colors.text },
                            ]}
                            numberOfLines={1}
                        >
                            {title}
                        </FormattedText>
                        <Button
                            variant="icon"
                            icon="close"
                            accessibilityLabel="Fermer le schéma"
                            onPress={() => setZoomed(false)}
                        />
                    </View>
                    <ScrollView contentContainerStyle={styles.modalContent}>
                        <Component focus={focus} expand={expand} />
                    </ScrollView>
                </SafeAreaView>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginTop: 16,
        paddingTop: 12,
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    pressable: {
        gap: 8,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    label: {
        fontWeight: "600",
        textTransform: "uppercase",
        letterSpacing: 0.5,
        flex: 1,
    },
    modal: {
        flex: 1,
    },
    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingLeft: 16,
        paddingRight: 8,
    },
    modalTitle: {
        flex: 1,
        fontWeight: "700",
    },
    modalContent: {
        padding: 16,
    },
});

export default VisualFigure;
