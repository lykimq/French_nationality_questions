/**
 * Unit tests for fingerprint utility.
 */

import {
    normalizeQuestionText,
} from "../../database/utils/fingerprint";

describe("normalizeQuestionText", () => {
    it("lower-cases the text", () => {
        expect(normalizeQuestionText("LA LIBERTÉ")).toBe("la liberté");
    });

    it("collapses whitespace", () => {
        expect(normalizeQuestionText("a  b\n\tc")).toBe("a b c");
    });

    it("strips typographic punctuation", () => {
        expect(normalizeQuestionText("«test»")).toBe("test");
        expect(normalizeQuestionText("liberté—égalité")).toBe("libertéégalité");
    });

    it("strips sentence punctuation", () => {
        expect(normalizeQuestionText("Qu'est-ce que c'est?")).toBe(
            "quest-ce que cest"
        );
    });

    it("preserves accented characters", () => {
        const text = "Les droits fondamentaux";
        expect(normalizeQuestionText(text)).toBe("les droits fondamentaux");
    });

    it("is idempotent", () => {
        const text = "  Liberté  ";
        const once = normalizeQuestionText(text);
        const twice = normalizeQuestionText(once);
        expect(once).toBe(twice);
    });
});
