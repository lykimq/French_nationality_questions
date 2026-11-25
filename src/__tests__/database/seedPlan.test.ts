/**
 * buildSeedRows on small hand-made sources and the real livret structure.
 */

import { DATA_FILES } from "../../shared/config/dataPaths";
import { buildSeedRows, fingerprintQuestions } from "../../database/seed/plan";
import {
    loadSeedSources,
    type LegacyFile,
    type LegacyQuestion,
    type LivretQaFile,
    type SeedSources,
} from "../../database/seed/sources";

const filesOf = (
    names: readonly string[],
    name: string,
    questions: readonly LegacyQuestion[]
): Record<string, LegacyFile> =>
    Object.fromEntries(
        names.map((n) => [
            n,
            { id: n, title: n, questions: n === name ? questions : [] },
        ])
    );

const sourcesWith = (
    formation: readonly LegacyQuestion[],
    newLivret: readonly LegacyQuestion[],
    livretQa: Record<string, LivretQaFile> = {}
): SeedSources => ({
    structure: loadSeedSources().structure,
    legacy: {
        formation: filesOf(
            DATA_FILES.FORMATION.FILES,
            "principes_et_valeurs.json",
            formation
        ),
        new_livret: filesOf(
            DATA_FILES.SUBCATEGORIES.FILES,
            "principes_valeurs.json",
            newLivret
        ),
    },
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
    it("keeps the livret_2026 question over a richer legacy duplicate", async () => {
        const legacy = {
            id: "pv_f_1",
            question: "Quelle est la devise de la France",
            explanation: "x".repeat(400),
            image: "pics/card.png",
        };

        const rows = await plan(sourcesWith([legacy], [], devisaQa()));

        expect(rows.questions).toEqual([
            expect.objectContaining({
                id: "l26_p1_1",
                source: "livret_2026",
                section_id: "partie_1.I",
                source_file: "src/data/knowledge/livret_2026/qa/partie_1.json",
                needs_review: 0,
            }),
        ]);
        expect(rows.sectionKeywords).toEqual([
            { section_id: "partie_1.I", keyword: "fraternité" },
        ]);
    });

    it("keeps the richer legacy duplicate and marks it for review", async () => {
        const question = "Quelle est la devise ?";
        const rows = await plan(
            sourcesWith(
                [{ id: "pv_f_1", question, explanation: "court" }],
                [{ id: "pv_l_1", question, explanation: "x".repeat(400) }]
            )
        );

        expect(rows.questions).toEqual([
            expect.objectContaining({
                id: "pv_l_1",
                source: "new_livret",
                source_file:
                    "src/data/knowledge/new_livret/principes_valeurs.json",
                needs_review: 1,
            }),
        ]);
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
            plan(sourcesWith([], [], devisaQa(overrides)))
        ).rejects.toThrow(message);
    });
});
