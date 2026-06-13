/**
 * Unit tests for richnessScore utility.
 */

import { richnessScore, pickRichest } from "../../database/utils/richnessScore";

describe("richnessScore", () => {
    it("scores test_civic with answers highest", () => {
        const q = {
            question: "q",
            explanation: "short",
            image_path: null,
            source: "test_civic" as const,
            hasAnswers: true,
        };
        expect(richnessScore(q)).toBeGreaterThanOrEqual(40);
    });

    it("scores new_livret with long explanation higher than formation short", () => {
        const newLivretLong = {
            question: "q",
            explanation: "a".repeat(400),
            image_path: null,
            source: "new_livret" as const,
            hasAnswers: false,
        };
        const formationShort = {
            question: "q",
            explanation: "short",
            image_path: null,
            source: "formation" as const,
            hasAnswers: false,
        };
        expect(richnessScore(newLivretLong)).toBeGreaterThan(
            richnessScore(formationShort)
        );
    });

    it("image_path adds score", () => {
        const withImage = {
            question: "q",
            explanation: "x",
            image_path: "pics/test.png",
            source: "formation" as const,
            hasAnswers: false,
        };
        const withoutImage = { ...withImage, image_path: null };
        expect(richnessScore(withImage)).toBeGreaterThan(
            richnessScore(withoutImage)
        );
    });
});

describe("pickRichest", () => {
    it("returns the richer candidate", () => {
        const rich = {
            question: "q",
            explanation: "a".repeat(500),
            image_path: "pics/img.png" as string | null,
            source: "new_livret" as const,
            hasAnswers: false,
        };
        const poor = {
            question: "q",
            explanation: "short",
            image_path: null as string | null,
            source: "formation" as const,
            hasAnswers: false,
        };
        expect(pickRichest(poor, rich)).toBe(rich);
    });

    it("returns the existing (a) when tied", () => {
        const a = {
            question: "q",
            explanation: "same",
            image_path: null as string | null,
            source: "formation" as const,
            hasAnswers: false,
        };
        const b = { ...a };
        // pickRichest returns b only if b score > a score (strict >)
        expect(pickRichest(a, b)).toBe(a);
    });
});
