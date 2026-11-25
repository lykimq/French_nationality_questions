import type { NavigationProp, ParamListBase } from "@react-navigation/native";
import type { QuestionsData } from "../../types/questionsData";
import { findQuestionIndexById } from "./questionUtils";
import type { SearchResultQuestion } from "./searchQuestions";

export type SearchResultNavigator = Pick<
    NavigationProp<ParamListBase>,
    "navigate"
> & {
    push?: (screen: string, params?: object) => void;
};

export type SearchResultNavigationOrigin = "homeStack" | "tabRoot";

export type GroupQuestionsParams = {
    groupId: string;
    questionId: string | number;
    initialIndex: number;
};

export const buildGroupQuestionsParams = (
    questionsData: QuestionsData,
    groupId: string,
    questionId: string | number
): GroupQuestionsParams | null => {
    const group = questionsData.groups.find((g) => g.id === groupId);
    if (!group) {
        return null;
    }

    const questionIndex = findQuestionIndexById(group.questions, questionId);

    return {
        groupId,
        questionId,
        initialIndex: questionIndex >= 0 ? questionIndex : 0,
    };
};

export const openSearchResult = (
    navigation: SearchResultNavigator,
    item: SearchResultQuestion,
    questionsData: QuestionsData,
    origin: SearchResultNavigationOrigin
): void => {
    const params = buildGroupQuestionsParams(
        questionsData,
        item.groupId,
        item.id
    );
    if (!params) {
        return;
    }

    if (origin === "homeStack") {
        if (navigation.push) {
            navigation.push("GroupQuestions", params);
        } else {
            navigation.navigate("GroupQuestions", params);
        }
        return;
    }

    // initial: false keeps Home under the question, so Back returns to it.
    navigation.navigate("HomeTab", {
        screen: "GroupQuestions",
        params,
        initial: false,
    });
};
