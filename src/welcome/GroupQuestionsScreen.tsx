import { useMemo } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { HomeStackParamList } from "../types";
import { useData } from "../shared/contexts/DataContext";
import { useTheme } from "../shared/contexts/ThemeContext";
import { resolveQuestionIndex } from "../shared/utils/questionUtils";
import QuestionSlideView from "./QuestionSlideView";
import { FormattedText } from "../shared/components";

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

    const displayTitle = group.title;
    const questionsCount = `${questions.length} questions`;

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: theme.colors.background },
            ]}
        >
            <SafeAreaView
                style={[
                    styles.safeArea,
                    { backgroundColor: theme.colors.headerBackground },
                ]}
                edges={["top"]}
            >
                <View
                    style={[
                        styles.header,
                        { backgroundColor: theme.colors.headerBackground },
                    ]}
                >
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={24}
                            color={theme.colors.headerText}
                        />
                    </TouchableOpacity>
                    <View style={styles.headerTextContainer}>
                        <FormattedText
                            style={[
                                styles.title,
                                { color: theme.colors.headerText },
                            ]}
                        >
                            {displayTitle}
                        </FormattedText>
                        <FormattedText
                            style={[
                                styles.count,
                                { color: theme.colors.headerText + "B3" },
                            ]}
                        >
                            {questionsCount}
                        </FormattedText>
                    </View>
                </View>
            </SafeAreaView>

            <QuestionSlideView
                key={slideViewKey}
                questions={questions}
                initialIndex={activeIndex}
                focusQuestionId={questionId}
            />
        </View>
    );
};

export default GroupQuestionsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {},
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingTop: 10,
        paddingHorizontal: 20,
        paddingBottom: 15,
    },
    backButton: {
        marginRight: 16,
    },
    headerTextContainer: {
        flex: 1,
    },
    title: {
        fontSize: 20,
        fontWeight: "bold",
        textAlign: "left",
    },
    count: {
        fontSize: 14,
        marginTop: 2,
    },
});
