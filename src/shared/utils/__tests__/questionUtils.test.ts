/**
 * Unit tests for question data processing utilities
 *
 * Purpose: finding a question in a list and formatting explanations.
 */
import {
    findQuestionIndexById,
    resolveQuestionIndex,
    formatExplanation,
} from "../questionUtils";

describe("questionUtils", () => {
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
        it("returns the list index, not the order of the id numbers", () => {
            const questions = [
                { id: "rh_l_10", question: "Ten" },
                { id: "rh_l_2", question: "Two" },
                { id: "rh_l_1", question: "One" },
            ];

            expect(findQuestionIndexById(questions, "rh_l_10")).toBe(0);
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
