/**
 * buildSeedRows on small hand-made sources and the real livret structure.
 */

import { buildSeedRows, fingerprintQuestions } from "../../database/seed/plan";
import {
    loadSeedSources,
    type LivretQaFile,
    type PersonalQuestion,
    type SeedSources,
} from "../../database/seed/sources";

const sourcesWith = (
    personal: readonly PersonalQuestion[],
    livretQa: Record<string, LivretQaFile> = {}
): SeedSources => ({
    structure: loadSeedSources().structure,
    personal: { questions: personal },
    livretQa,
});

// Section partie_1.I is on page 6 and its body names the motto.
const devisaQa = (
    overrides: Partial<{
        keyword: string;
        page: number;
        section: string;
        explanation: string;
    }> = {}
): Record<string, LivretQaFile> => ({
    partie_1: {
        sections: {
            [overrides.section ?? "partie_1.I"]: {
                keywords: [overrides.keyword ?? "fraternité"],
                questions: [
                    {
                        id: "l26_p1_1",
                        question: "Quelle est la devise de la France ?",
                        explanation:
                            overrides.explanation ??
                            "Liberté, égalité, fraternité.",
                        page_start: overrides.page ?? 6,
                        page_end: overrides.page ?? 6,
                    },
                ],
            },
        },
    },
});

// The fake hash is the normalised text itself, so equal texts collide.
const plan = async (sources: SeedSources) =>
    buildSeedRows(await fingerprintQuestions(async (t) => t, sources), sources);

describe("buildSeedRows", () => {
    it("links livret questions to their section and personal ones to none", async () => {
        const personal = {
            id: "vpi_l_1",
            question: "Pourquoi voulez-vous devenir Français ?",
            explanation: "Parce que.",
        };

        const rows = await plan(sourcesWith([personal], devisaQa()));

        expect(rows.questions).toEqual([
            expect.objectContaining({
                id: "l26_p1_1",
                source: "livret_2026",
                section_id: "partie_1.I",
                source_file: "src/data/knowledge/livret_2026/qa/partie_1.json",
            }),
            expect.objectContaining({
                id: "vpi_l_1",
                source: "vie_personnelle",
                category_id: "vivre_en_france",
                section_id: null,
                source_page_start: null,
            }),
        ]);
        expect(rows.sectionKeywords).toEqual([
            { section_id: "partie_1.I", keyword: "fraternité" },
        ]);
    });

    it("rejects a personal question with the text of a livret question", async () => {
        const duplicate = {
            id: "vpi_l_1",
            question: "Quelle est la devise de la France",
            explanation: "Liberté, égalité, fraternité.",
        };

        await expect(
            plan(sourcesWith([duplicate], devisaQa()))
        ).rejects.toThrow(/l26_p1_1 and vpi_l_1 have the same text/);
    });

    it.each([
        ["a page outside the section", { page: 7 }, /outside partie_1.I/],
        [
            "a keyword absent from the body",
            { keyword: "mot absent" },
            /not in body/,
        ],
        [
            "a section of another chapter",
            { section: "partie_2.I" },
            /not a section/,
        ],
        ["an empty explanation", { explanation: " " }, /empty text/],
    ])("rejects livret Q&A with %s", async (_case, overrides, message) => {
        await expect(
            plan(sourcesWith([], devisaQa(overrides)))
        ).rejects.toThrow(message);
    });
});
