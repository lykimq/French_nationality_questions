import React from "react";
import { View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../shared/contexts/ThemeContext";
import { Card, FormattedText, IconCircle } from "../shared/components";
import { useChapterAccent } from "../theme/AccentContext";

const TITLE_SCALE = 1.1;
const CAPTION_SCALE = 0.85;
const ICON_CIRCLE = 48;
const EDGE_WIDTH = 4;

interface GroupCardProps {
    title: string;
    description: string;
    groupId: string;
    count: number;
    onPress: () => void;
}

const GroupCard: React.FC<GroupCardProps> = ({
    title,
    description,
    groupId,
    count,
    onPress,
}) => {
    const { theme } = useTheme();
    const { icon, fill, tint } = useChapterAccent(groupId);
    const countLabel = `${count} ${count === 1 ? "question" : "questions"}`;

    return (
        <Card
            onPress={onPress}
            accessibilityLabel={`${title}, ${countLabel}`}
            style={[
                styles.card,
                { borderLeftWidth: EDGE_WIDTH, borderLeftColor: fill },
            ]}
        >
            <IconCircle icon={icon} fill={fill} size={ICON_CIRCLE} />
            <View style={styles.content}>
                <FormattedText
                    scale={TITLE_SCALE}
                    style={[styles.title, { color: theme.colors.text }]}
                >
                    {title}
                </FormattedText>
                <FormattedText
                    style={{ color: theme.colors.textSecondary }}
                    numberOfLines={2}
                >
                    {description}
                </FormattedText>
                <FormattedText
                    scale={CAPTION_SCALE}
                    style={{ color: tint, fontWeight: "700" }}
                >
                    {countLabel}
                </FormattedText>
            </View>
            <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.textMuted}
            />
        </Card>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 12,
    },
    content: {
        flex: 1,
        gap: 2,
    },
    title: {
        fontWeight: "700",
    },
});

export default GroupCard;
