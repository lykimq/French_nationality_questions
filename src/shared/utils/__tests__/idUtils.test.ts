/**
 * Unit tests for ID utility functions
 *
 * Purpose: Tests critical ID extraction and validation logic used throughout the app.
 * These utilities handle converting various ID formats (numeric, string with numbers)
 * into normalized numeric IDs, which is essential for question identification,
 * data processing, and preventing ID-related bugs.
 */
import { extractNumericId } from "../idUtils";

describe("idUtils", () => {
    describe("extractNumericId", () => {
        it("should extract numeric ID from number", () => {
            expect(extractNumericId(42)).toBe(42);
            expect(extractNumericId(0)).toBe(0);
            expect(extractNumericId(1000)).toBe(1000);
        });

        it("should extract numeric ID from string with number", () => {
            expect(extractNumericId("formation_1")).toBe(1);
            expect(extractNumericId("livret_42")).toBe(42);
            expect(extractNumericId("question123")).toBe(123);
        });

        it("takes the question number, not the 26 of a livret 2026 id", () => {
            expect(extractNumericId("l26_p5_99")).toBe(99);
        });

        it("should return undefined for invalid inputs", () => {
            expect(extractNumericId("no-number")).toBeUndefined();
            expect(extractNumericId(null)).toBeUndefined();
            expect(extractNumericId(undefined)).toBeUndefined();
            expect(extractNumericId({})).toBeUndefined();
        });
    });
});
