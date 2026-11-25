/**
 * Unit tests for question data processing utilities
 *
 * Purpose: finding a question in a list and splitting explanations into blocks.
 */
import {
    findQuestionIndexById,
    resolveQuestionIndex,
    parseExplanation,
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

    describe("parseExplanation", () => {
        it("keeps a plain answer as one paragraph", () => {
            const input = "Bleu, blanc, rouge. Créé pendant la Révolution.";

            expect(parseExplanation(input)).toEqual([
                { type: "paragraph", text: input },
            ]);
        });

        it("splits an intro line from its bullet list", () => {
            const input =
                "Exprimez votre attachement :\n- Vous aimez la culture\n- Vous souhaitez vous intégrer";

            expect(parseExplanation(input)).toEqual([
                { type: "paragraph", text: "Exprimez votre attachement :" },
                {
                    type: "bullets",
                    items: [
                        { lead: null, text: "Vous aimez la culture" },
                        { lead: null, text: "Vous souhaitez vous intégrer" },
                    ],
                },
            ]);
        });

        it("takes the date before a colon as the bullet lead", () => {
            const input =
                "- 14 juillet 1789 : prise de la Bastille\n- 1792-1804 : Première République\n- Cinq : pas de date";

            expect(parseExplanation(input)).toEqual([
                {
                    type: "bullets",
                    items: [
                        {
                            lead: "14 juillet 1789",
                            text: "prise de la Bastille",
                        },
                        { lead: "1792-1804", text: "Première République" },
                        { lead: null, text: "Cinq : pas de date" },
                    ],
                },
            ]);
        });

        it("returns no blocks for an empty explanation", () => {
            expect(parseExplanation("")).toEqual([]);
        });
    });
});
