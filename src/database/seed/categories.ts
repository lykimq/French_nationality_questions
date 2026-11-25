/**
 * Canonical categories and the maps from source files and chapters to them.
 * No app imports, so scripts/seedDatabase.ts can load it under tsx.
 */

import type { CategoryRow, SubCategoryRow } from "../types";

// ─────────────────────────────────────────────────────────────────────────────
// Canonical category definitions (the five themes)
// ─────────────────────────────────────────────────────────────────────────────

export const CANONICAL_CATEGORIES: readonly CategoryRow[] = [
    {
        id: "principes_et_valeurs",
        title: "Principes et valeurs de la République",
        icon: "flag",
        description:
            "La devise, les symboles, la laïcité et les valeurs fondamentales de la République française.",
        sort_order: 1,
    },
    {
        id: "system_et_politique",
        title: "Système politique et institutions",
        icon: "institution",
        description:
            "La Constitution, le gouvernement, le Parlement, les collectivités territoriales et les institutions européennes.",
        sort_order: 2,
    },
    {
        id: "droits_et_devoirs",
        title: "Droits et devoirs",
        icon: "scale",
        description:
            "Les droits fondamentaux, les obligations légales, la justice et la citoyenneté.",
        sort_order: 3,
    },
    {
        id: "histoire_geographie_culture",
        title: "Histoire, géographie et culture",
        icon: "map",
        description:
            "L'histoire de France, la géographie, le patrimoine culturel et les repères historiques.",
        sort_order: 4,
    },
    {
        id: "vivre_en_france",
        title: "Vivre dans la société française",
        icon: "home",
        description:
            "La vie quotidienne, l'intégration, la santé, le travail et l'autorité parentale.",
        sort_order: 5,
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Sub-category definitions (New Livret granularity)
// ─────────────────────────────────────────────────────────────────────────────

export const CANONICAL_SUB_CATEGORIES: readonly SubCategoryRow[] = [
    // ── principes_et_valeurs ──────────────────────────────────────────────
    {
        id: "valeurs_republicaines",
        category_id: "principes_et_valeurs",
        title: "Valeurs républicaines",
        sort_order: 3,
    },

    // ── system_et_politique ───────────────────────────────────────────────
    {
        id: "democratie_vote",
        category_id: "system_et_politique",
        title: "Démocratie et vote",
        sort_order: 1,
    },
    {
        id: "administration_locale",
        category_id: "system_et_politique",
        title: "Administration locale et territoriale",
        sort_order: 3,
    },

    // ── droits_et_devoirs ─────────────────────────────────────────────────
    {
        id: "droits_fondamentaux",
        category_id: "droits_et_devoirs",
        title: "Droits fondamentaux",
        sort_order: 1,
    },
    {
        id: "ddhc",
        category_id: "droits_et_devoirs",
        title: "Déclaration des droits de l'homme et du citoyen",
        sort_order: 2,
    },

    // ── histoire_geographie_culture ───────────────────────────────────────
    {
        id: "reperes_historiques",
        category_id: "histoire_geographie_culture",
        title: "Repères historiques",
        sort_order: 1,
    },
    {
        id: "geographie_territoires",
        category_id: "histoire_geographie_culture",
        title: "Géographie et territoires",
        sort_order: 2,
    },
    {
        id: "heritage_culturel",
        category_id: "histoire_geographie_culture",
        title: "Patrimoine et culture",
        sort_order: 3,
    },
    {
        id: "france_europe_monde",
        category_id: "histoire_geographie_culture",
        title: "France, Europe et monde",
        sort_order: 4,
    },

    // ── vivre_en_france ───────────────────────────────────────────────────
    {
        id: "vie_personnelle",
        category_id: "vivre_en_france",
        title: "Vie personnelle et intégration",
        sort_order: 1,
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Source → category mapping
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Maps a source JSON file key to its canonical category_id.
 * The file key is the filename without extension, relative to its source dir.
 */
export const FILE_TO_CATEGORY_MAP: Record<string, string> = {
    // ── Formation ─────────────────────────────────────────────────────────
    "formation/principes_et_valeurs": "principes_et_valeurs",
    "formation/histoire_geographie_et_culture": "histoire_geographie_culture",
    "formation/droits_et_devoirs": "droits_et_devoirs",
    "formation/system_et_politique": "system_et_politique",
    "formation/vivre_dans_la_societe_francaise": "vivre_en_france",

    // ── New Livret ────────────────────────────────────────────────────────
    "new_livret/principes_valeurs": "principes_et_valeurs",
    "new_livret/democratie_politique": "system_et_politique",
    "new_livret/administration_locale": "system_et_politique",
    "new_livret/droits_devoirs": "droits_et_devoirs",
    "new_livret/ddhc": "droits_et_devoirs",
    "new_livret/reperes_historiques": "histoire_geographie_culture",
    "new_livret/geographie_sites": "histoire_geographie_culture",
    "new_livret/arts_culture_sports": "histoire_geographie_culture",
    "new_livret/france_europe_monde": "histoire_geographie_culture",
    "new_livret/vie_personnelle_integration": "vivre_en_france",
};

/** Maps New Livret file keys to their sub_category_id; formation has none. */
export const FILE_TO_SUBCATEGORY_MAP: Record<string, string> = {
    "new_livret/administration_locale": "administration_locale",
    "new_livret/arts_culture_sports": "heritage_culturel",
    "new_livret/ddhc": "ddhc",
    "new_livret/democratie_politique": "democratie_vote",
    "new_livret/droits_devoirs": "droits_fondamentaux",
    "new_livret/france_europe_monde": "france_europe_monde",
    "new_livret/geographie_sites": "geographie_territoires",
    "new_livret/principes_valeurs": "valeurs_republicaines",
    "new_livret/reperes_historiques": "reperes_historiques",
    "new_livret/vie_personnelle_integration": "vie_personnelle",
};

/**
 * Category of each chapter's livret_2026 questions, kept while
 * questions.category_id is NOT NULL (annexes: DDHC and citizen's charter).
 */
export const CHAPTER_TO_CATEGORY_MAP: Record<string, string> = {
    avant_propos: "principes_et_valeurs",
    partie_1: "principes_et_valeurs",
    partie_2: "system_et_politique",
    partie_3: "droits_et_devoirs",
    partie_4: "histoire_geographie_culture",
    partie_5: "vivre_en_france",
    annexes: "droits_et_devoirs",
};
