/**
 * Unit tests for question data processing utilities
 *
 * Purpose: Tests critical question data transformation and formatting functions:
 * - Sorting questions by ID (handles numeric and string IDs)
 * - Formatting question explanations with proper line breaks and special markers
 *
 * These utilities ensure question data is correctly processed and displayed throughout the app.
 */
import {
    sortQuestionsById,
    findQuestionIndexById,
    resolveQuestionIndex,
    formatExplanation,
} from "../questionUtils";

describe("questionUtils", () => {
    describe("sortQuestionsById", () => {
        it("should sort questions by numeric ID in ascending order", () => {
            const questions = [
                { id: 3, question: "Question 3" },
                { id: 1, question: "Question 1" },
                { id: 2, question: "Question 2" },
            ];

            const sorted = sortQuestionsById(questions);

            expect(sorted[0].id).toBe(1);
            expect(sorted[1].id).toBe(2);
            expect(sorted[2].id).toBe(3);
        });

        it("should handle string IDs with numeric extraction", () => {
            const questions = [
                { id: "formation_3", question: "Question 3" },
                { id: "formation_1", question: "Question 1" },
                { id: "formation_2", question: "Question 2" },
            ];

            const sorted = sortQuestionsById(questions);

            expect(sorted[0].id).toBe("formation_1");
            expect(sorted[1].id).toBe("formation_2");
            expect(sorted[2].id).toBe("formation_3");
        });

        it("should handle mixed numeric and string IDs", () => {
            const questions = [
                { id: 5, question: "Question 5" },
                { id: "livret_2", question: "Question 2" },
                { id: 1, question: "Question 1" },
            ];

            const sorted = sortQuestionsById(questions);

            expect(sorted[0].id).toBe(1);
            expect(sorted[1].id).toBe("livret_2");
            expect(sorted[2].id).toBe(5);
        });
    });

    describe("resolveQuestionIndex", () => {
        it("prefers question id over initial index", () => {
            const questions = [
                { id: "rh_l_1", question: "One" },
                { id: "rh_l_2", question: "Two" },
            ];

            expect(
                resolveQuestionIndex(questions, {
                    questionId: "rh_l_2",
                    initialIndex: 0,
                })
            ).toBe(1);
        });
    });

    describe("findQuestionIndexById", () => {
        it("returns the sorted index for a matching question id", () => {
            const questions = [
                { id: "rh_l_10", question: "Ten" },
                { id: "rh_l_2", question: "Two" },
                { id: "rh_l_1", question: "One" },
            ];

            expect(findQuestionIndexById(questions, "rh_l_2")).toBe(1);
        });

        it("returns -1 when the question id is not found", () => {
            const questions = [{ id: "rh_l_1", question: "One" }];

            expect(findQuestionIndexById(questions, "missing")).toBe(-1);
        });
    });

    describe("formatExplanation", () => {
        it("should format explanation with proper line breaks", () => {
            const input = "First sentence. Second sentence! Third sentence?";
            const result = formatExplanation(input);

            expect(result).toContain("First sentence.");
            expect(result).toContain("Second sentence!");
            expect(result).toContain("Third sentence?");
        });

        it("should preserve numbered lists without adding extra breaks", () => {
            const input = "1. First item. 2. Second item.";
            const result = formatExplanation(input);

            expect(result).not.toContain("1. First item.\n\n");
            expect(result).toContain("1. First item.");
        });

        it("should format bracketed content with arrows", () => {
            const input = "Text [important note] more text";
            const result = formatExplanation(input);

            expect(result).toContain("→ important note ←");
        });
    });
});
