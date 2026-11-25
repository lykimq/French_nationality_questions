/**
 * Canonical categories and the maps from chapters and other sources to them.
 * No app imports, so scripts/seedDatabase.ts can load it under tsx.
 */

import type { CategoryRow } from "../types";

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
// Source → category mapping
// ─────────────────────────────────────────────────────────────────────────────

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

/** Category of the vie_personnelle interview questions. */
export const PERSONAL_CATEGORY_ID = "vivre_en_france";
