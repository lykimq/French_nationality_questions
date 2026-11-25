import {
    openSearchResult,
    buildGroupQuestionsParams,
    type SearchResultNavigator,
} from "../searchNavigation";
import type { SearchResultQuestion } from "../searchQuestions";
import type { QuestionsData } from "../../../types/questionsData";

const livretItem: SearchResultQuestion = {
    id: 1,
    rawQuestionId: "l26_p1_1",
    question: "Test?",
    explanation: "Exp",
    groupId: "partie_1",
    groupTitle: "Partie 1",
    contentSource: "livret_2026",
};

const questionsData: QuestionsData = {
    groups: [
        {
            id: "partie_1",
            title: "Partie 1",
            description: "",
            icon: "book",
            sections: [],
            questions: [
                { id: "l26_p1_1", question: "Q1", explanation: "E1" },
                { id: "l26_p1_2", question: "Q2", explanation: "E2" },
            ],
        },
    ],
};

describe("searchNavigation", () => {
    it("buildGroupQuestionsParams resolves index by question id", () => {
        expect(
            buildGroupQuestionsParams(questionsData, "partie_1", "l26_p1_2")
        ).toEqual({
            groupId: "partie_1",
            questionId: "l26_p1_2",
            initialIndex: 1,
        });
    });

    it("openSearchResult pushes GroupQuestions from home stack for livret", () => {
        const push = jest.fn();
        const navigate = jest.fn();
        const navigation = { navigate, push, getParent: jest.fn() };

        openSearchResult(navigation, livretItem, questionsData, "homeStack");

        expect(push).toHaveBeenCalledWith("GroupQuestions", {
            groupId: "partie_1",
            questionId: "l26_p1_1",
            initialIndex: 0,
        });
        expect(navigate).not.toHaveBeenCalled();
    });

    it("openSearchResult opens the selected livret question from search tab", () => {
        const tabNavigate = jest.fn();
        const navigation = {
            navigate: jest.fn(),
            push: jest.fn(),
            getParent: () => ({ navigate: tabNavigate }),
        };

        openSearchResult(
            navigation as SearchResultNavigator,
            { ...livretItem, rawQuestionId: "l26_p1_2" },
            questionsData,
            "tabRoot"
        );

        expect(tabNavigate).toHaveBeenCalledWith("HomeTab", {
            state: {
                routes: [
                    { name: "Home" },
                    {
                        name: "GroupQuestions",
                        params: {
                            groupId: "partie_1",
                            questionId: "l26_p1_2",
                            initialIndex: 1,
                        },
                    },
                ],
                index: 1,
            },
        });
    });
});
