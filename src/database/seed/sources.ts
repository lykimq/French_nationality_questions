/**
 * Every bundled JSON file the seed reads, as static requires that both Metro
 * and tsx resolve. Adding a livret_2026 Q&A file means adding a line here.
 */

import type { ChapterRow, SectionRow } from "../types";

export interface LivretStructure {
    readonly source: string;
    readonly chapters: readonly ChapterRow[];
    readonly sections: readonly SectionRow[];
}

/** Interview questions on the applicant's own life; not from the livret. */
export interface PersonalQuestion {
    readonly id: string;
    readonly question: string;
    readonly explanation: string;
}

export interface PersonalFile {
    readonly questions: readonly PersonalQuestion[];
}

export interface LivretQaQuestion {
    readonly id: string;
    readonly question: string;
    readonly explanation: string;
    readonly page_start: number;
    readonly page_end: number;
}

export interface LivretQaSection {
    /** Picked by hand; each must appear in the section body. */
    readonly keywords: readonly string[];
    readonly questions: readonly LivretQaQuestion[];
}

/** One qa/<chapter_id>.json file: Q&A keyed by section id. */
export interface LivretQaFile {
    readonly sections: Readonly<Record<string, LivretQaSection>>;
}

export interface SeedSources {
    readonly structure: LivretStructure;
    readonly personal: PersonalFile;
    /** Keyed by chapter id. */
    readonly livretQa: Readonly<Record<string, LivretQaFile>>;
}

export const LIVRET_QA_DIRECTORY = "src/data/knowledge/livret_2026/qa/";

export const PERSONAL_QUESTIONS_FILE =
    "src/data/knowledge/vie_personnelle/vie_personnelle.json";

/** Requires inside a function so the JSON loads only when the app seeds. */
export const loadSeedSources = (): SeedSources => ({
    structure: require("../../data/knowledge/livret_2026/structure.json"),
    personal: require("../../data/knowledge/vie_personnelle/vie_personnelle.json"),
    livretQa: {
        avant_propos: require("../../data/knowledge/livret_2026/qa/avant_propos.json"),
        partie_1: require("../../data/knowledge/livret_2026/qa/partie_1.json"),
        partie_2: require("../../data/knowledge/livret_2026/qa/partie_2.json"),
        partie_3: require("../../data/knowledge/livret_2026/qa/partie_3.json"),
        partie_4: require("../../data/knowledge/livret_2026/qa/partie_4.json"),
        partie_5: require("../../data/knowledge/livret_2026/qa/partie_5.json"),
        annexes: require("../../data/knowledge/livret_2026/qa/annexes.json"),
    },
});
