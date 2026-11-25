import React, { useMemo } from "react";
import { View, StyleSheet, SectionList } from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HomeStackParamList, Question, QuestionGroup } from "../types";
import { useData } from "../shared/contexts/DataContext";
import { useTheme } from "../shared/contexts/ThemeContext";
import { FormattedText, QuestionListRow } from "../shared/components";
import { AccentProvider, useAccent } from "../theme/AccentContext";
import ChapterHeader from "./ChapterHeader";

type GroupRouteProp = RouteProp<HomeStackParamList, "Group">;
type GroupNavigationProp = NativeStackNavigationProp<HomeStackParamList>;

/** Livret headings start at level 2; deeper ones are indented by this much. */
const INDENT_PER_LEVEL = 12;
const TOP_HEADING_LEVEL = 2;

interface NumberedQuestion {
    readonly question: Question;
    /** Position in the whole group, which the slide view opens at. */
    readonly index: number;
}

interface ListSection {
    readonly title: string | null;
    readonly level: number;
    readonly data: readonly NumberedQuestion[];
}

/** Returns one list section per livret heading, or one untitled section. */
const listSections = (group: QuestionGroup): ListSection[] => {
    const numbered = group.questions.map((question, index) => ({
        question,
        index,
    }));
    if (group.sections.length === 0) {
        return [{ title: null, level: TOP_HEADING_LEVEL, data: numbered }];
    }
    const bySection = new Map<string, NumberedQuestion[]>();
    for (const n of numbered) {
        const key = n.question.sectionId ?? "";
        const list = bySection.get(key);
        if (list) list.push(n);
        else bySection.set(key, [n]);
    }
    return group.sections.map((s) => ({
        title: s.title,
        level: s.level,
        data: bySection.get(s.id) ?? [],
    }));
};

const SectionHeading: React.FC<{ title: string; level: number }> = ({
    title,
    level,
}) => {
    const { theme } = useTheme();
    const { tint } = useAccent();
    return (
        <FormattedText
            style={[
                styles.sectionTitle,
                {
                    color: tint,
                    backgroundColor: theme.colors.background,
                    paddingLeft: (level - TOP_HEADING_LEVEL) * INDENT_PER_LEVEL,
                },
            ]}
        >
            {title}
        </FormattedText>
    );
};

const GroupScreen = () => {
    const route = useRoute<GroupRouteProp>();
    const navigation = useNavigation<GroupNavigationProp>();
    const { theme } = useTheme();
    const { groupId } = route.params;
    const { questionsData } = useData();

    const group = questionsData.groups.find((g) => g.id === groupId);
    const sections = useMemo(() => (group ? listSections(group) : []), [group]);

    if (!group) {
        return (
            <View
                style={[
                    styles.container,
                    { backgroundColor: theme.colors.background },
                ]}
            >
                <FormattedText style={{ color: theme.colors.text }}>
                    Chapitre non trouvé : {groupId}
                </FormattedText>
            </View>
        );
    }

    return (
        <AccentProvider groupId={groupId}>
            <View
                style={[
                    styles.container,
                    { backgroundColor: theme.colors.background },
                ]}
            >
                <ChapterHeader
                    title={group.title}
                    subtitle={`${group.questions.length} questions`}
                    onBack={() => navigation.goBack()}
                />

                <SectionList
                    style={styles.content}
                    sections={sections}
                    keyExtractor={(item) => String(item.question.id)}
                    renderSectionHeader={({ section }) =>
                        section.title === null ? null : (
                            <SectionHeading
                                title={section.title}
                                level={section.level}
                            />
                        )
                    }
                    renderItem={({ item }) => (
                        <QuestionListRow
                            number={item.index + 1}
                            question={item.question.question}
                            borderBottomColor={theme.colors.divider}
                            onPress={() =>
                                navigation.navigate("GroupQuestions", {
                                    groupId,
                                    initialIndex: item.index,
                                    questionId: item.question.id,
                                })
                            }
                        />
                    )}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 40 }}
                />
            </View>
        </AccentProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: "600",
        paddingTop: 16,
        paddingBottom: 6,
    },
});

export default GroupScreen;
