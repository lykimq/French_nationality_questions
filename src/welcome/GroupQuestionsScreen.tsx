import { useMemo } from "react";
import { View, StyleSheet } from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HomeStackParamList } from "../types";
import { useData } from "../shared/contexts/DataContext";
import { useTheme } from "../shared/contexts/ThemeContext";
import { resolveQuestionIndex } from "../shared/utils/questionUtils";
import QuestionSlideView from "./QuestionSlideView";
import { FormattedText } from "../shared/components";
import { AccentProvider } from "../theme/AccentContext";
import ChapterHeader from "./ChapterHeader";

type GroupQuestionsRouteProp = RouteProp<HomeStackParamList, "GroupQuestions">;
type GroupQuestionsNavigationProp = NativeStackNavigationProp<
    HomeStackParamList,
    "GroupQuestions"
>;

const GroupQuestionsScreen = () => {
    const route = useRoute<GroupQuestionsRouteProp>();
    const navigation = useNavigation<GroupQuestionsNavigationProp>();
    const { theme } = useTheme();
    const { groupId, initialIndex = 0, questionId } = route.params;
    const { questionsData } = useData();

    const group = questionsData.groups.find((g) => g.id === groupId);
    const questions = group?.questions ?? [];

    const activeIndex = useMemo(
        () =>
            resolveQuestionIndex(questions, {
                questionId,
                initialIndex,
            }),
        [questions, questionId, initialIndex]
    );

    const slideViewKey = `${groupId}-${String(questionId)}`;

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

    const questionsCount = `${questions.length} questions`;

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
                    subtitle={questionsCount}
                    onBack={() => navigation.goBack()}
                />

                <QuestionSlideView
                    key={slideViewKey}
                    questions={questions}
                    initialIndex={activeIndex}
                    focusQuestionId={questionId}
                />
            </View>
        </AccentProvider>
    );
};

export default GroupQuestionsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
