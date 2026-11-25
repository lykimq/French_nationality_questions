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

/** Question shape shared by the formation and new_livret files. */
export interface LegacyQuestion {
    readonly id: string;
    readonly question: string;
    readonly explanation: string;
    readonly image?: string | null;
}

export interface LegacyFile {
    readonly id: string;
    readonly title: string;
    readonly questions: readonly LegacyQuestion[];
}

export type LegacySource = "formation" | "new_livret";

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
    /** Keyed by source, then by file name as listed in DATA_FILES. */
    readonly legacy: Readonly<
        Record<LegacySource, Readonly<Record<string, LegacyFile>>>
    >;
    /** Keyed by chapter id. */
    readonly livretQa: Readonly<Record<string, LivretQaFile>>;
}

export const LIVRET_QA_DIRECTORY = "src/data/knowledge/livret_2026/qa/";

/** Requires inside a function so the JSON loads only when the app seeds. */
export const loadSeedSources = (): SeedSources => ({
    structure: require("../../data/knowledge/livret_2026/structure.json"),
    legacy: {
        formation: {
            "principes_et_valeurs.json": require("../../data/knowledge/formation/principes_et_valeurs.json"),
            "histoire_geographie_et_culture.json": require("../../data/knowledge/formation/histoire_geographie_et_culture.json"),
            "droits_et_devoirs.json": require("../../data/knowledge/formation/droits_et_devoirs.json"),
            "system_et_politique.json": require("../../data/knowledge/formation/system_et_politique.json"),
            "vivre_dans_la_societe_francaise.json": require("../../data/knowledge/formation/vivre_dans_la_societe_francaise.json"),
        },
        new_livret: {
            "administration_locale.json": require("../../data/knowledge/new_livret/administration_locale.json"),
            "arts_culture_sports.json": require("../../data/knowledge/new_livret/arts_culture_sports.json"),
            "ddhc.json": require("../../data/knowledge/new_livret/ddhc.json"),
            "democratie_politique.json": require("../../data/knowledge/new_livret/democratie_politique.json"),
            "droits_devoirs.json": require("../../data/knowledge/new_livret/droits_devoirs.json"),
            "france_europe_monde.json": require("../../data/knowledge/new_livret/france_europe_monde.json"),
            "geographie_sites.json": require("../../data/knowledge/new_livret/geographie_sites.json"),
            "principes_valeurs.json": require("../../data/knowledge/new_livret/principes_valeurs.json"),
            "reperes_historiques.json": require("../../data/knowledge/new_livret/reperes_historiques.json"),
            "vie_personnelle_integration.json": require("../../data/knowledge/new_livret/vie_personnelle_integration.json"),
        },
    },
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
