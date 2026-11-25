import type { NavigationProp, ParamListBase } from "@react-navigation/native";
import type { FrenchQuestionsData } from "../../types/questionsData";
import { findQuestionIndexById } from "./questionUtils";
import type { SearchResultQuestion } from "./searchQuestions";

export type SearchResultNavigator = Pick<
    NavigationProp<ParamListBase>,
    "navigate" | "getParent"
> & {
    push?: (screen: string, params?: object) => void;
};

export type SearchResultNavigationOrigin = "homeStack" | "tabRoot";

export type CategoryQuestionsParams = {
    categoryId: string;
    questionId: string | number;
    initialIndex: number;
};

export const buildCategoryQuestionsParams = (
    questionsData: FrenchQuestionsData,
    categoryId: string,
    questionId: string | number
): CategoryQuestionsParams | null => {
    const category = questionsData.categories.find((c) => c.id === categoryId);
    if (!category) {
        return null;
    }

    const questionIndex = findQuestionIndexById(
        category.questions || [],
        questionId
    );

    return {
        categoryId,
        questionId,
        initialIndex: questionIndex >= 0 ? questionIndex : 0,
    };
};

export const openSearchResult = (
    navigation: SearchResultNavigator,
    item: SearchResultQuestion,
    questionsData: FrenchQuestionsData,
    origin: SearchResultNavigationOrigin
): void => {
    const tabNavigation = navigation.getParent?.();
    const params = buildCategoryQuestionsParams(
        questionsData,
        item.categoryId,
        item.rawQuestionId
    );
    if (!params) {
        return;
    }

    if (origin === "homeStack") {
        if (navigation.push) {
            navigation.push("CategoryQuestions", params);
        } else {
            navigation.navigate("CategoryQuestions", params);
        }
        return;
    }

    tabNavigation?.navigate("HomeTab", {
        state: {
            routes: [
                { name: "Home" },
                { name: "CategoryQuestions", params },
            ],
            index: 1,
        },
    });
};
