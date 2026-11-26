import { isNamedBySources } from "../questionSources";

describe("isNamedBySources", () => {
    it("is true for a question named by several sources", () => {
        expect(isNamedBySources("vpi_l_1")).toBe(true);
    });

    it("is true for a question that only one testimony names", () => {
        expect(isNamedBySources("l26_p2_69")).toBe(true);
    });

    it("is false for a question no source names", () => {
        expect(isNamedBySources("l26_p2_1")).toBe(false);
    });

    it("is false for a question named only by one guide", () => {
        expect(isNamedBySources("l26_p4_9")).toBe(false);
    });
});
