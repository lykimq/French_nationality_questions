/**
 * Category & sub-category seeder.
 *
 * Inserts the five canonical civic exam categories and all sub-categories
 * derived from the New Livret granularity.
 *
 * All inserts are INSERT OR IGNORE — safe to call multiple times.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import { createLogger } from "../../shared/utils/logger";

const logger = createLogger("CategorySeeder");

// ─────────────────────────────────────────────────────────────────────────────
// Canonical category definitions (the five civic exam themes)
// ─────────────────────────────────────────────────────────────────────────────

export const CANONICAL_CATEGORIES = [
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
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Sub-category definitions (New Livret granularity)
// ─────────────────────────────────────────────────────────────────────────────

export const CANONICAL_SUB_CATEGORIES = [
    // ── principes_et_valeurs ──────────────────────────────────────────────
    {
        id: "devise_symboles",
        category_id: "principes_et_valeurs",
        title: "Devise et symboles de la République",
        sort_order: 1,
    },
    {
        id: "laicite",
        category_id: "principes_et_valeurs",
        title: "Laïcité",
        sort_order: 2,
    },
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
        id: "organisation_republique",
        category_id: "system_et_politique",
        title: "Organisation de la République",
        sort_order: 2,
    },
    {
        id: "administration_locale",
        category_id: "system_et_politique",
        title: "Administration locale et territoriale",
        sort_order: 3,
    },
    {
        id: "institutions_europeennes",
        category_id: "system_et_politique",
        title: "Institutions européennes",
        sort_order: 4,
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
    {
        id: "obligations_devoirs",
        category_id: "droits_et_devoirs",
        title: "Obligations et devoirs",
        sort_order: 3,
    },
    {
        id: "droits_situationnels",
        category_id: "droits_et_devoirs",
        title: "Droits en situation",
        sort_order: 4,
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
    {
        id: "sante",
        category_id: "vivre_en_france",
        title: "Santé",
        sort_order: 2,
    },
    {
        id: "travail",
        category_id: "vivre_en_france",
        title: "Travail",
        sort_order: 3,
    },
    {
        id: "autorite_parentale_education",
        category_id: "vivre_en_france",
        title: "Autorité parentale et éducation",
        sort_order: 4,
    },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// File → category mapping (used by question seeders)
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

    // ── Test Civic ────────────────────────────────────────────────────────
    "test_civic/principes_et_valeurs": "principes_et_valeurs",
    "test_civic/system_et_politique": "system_et_politique",
    "test_civic/droits_et_devoirs": "droits_et_devoirs",
    "test_civic/histoire_geographie_et_culture": "histoire_geographie_culture",
    "test_civic/hist_geo_part1": "histoire_geographie_culture",
    "test_civic/hist_geo_part2": "histoire_geographie_culture",
    "test_civic/vivre_dans_la_societe_francaise": "vivre_en_france",
};

/**
 * Maps New Livret file keys to their sub_category_id.
 * Formation and test_civic questions use subTheme from the JSON directly
 * (mapped in the question seeder).
 */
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

// ─────────────────────────────────────────────────────────────────────────────
// Seeder function
// ─────────────────────────────────────────────────────────────────────────────

export const seedCategories = async (
    db: SQLiteDatabase
): Promise<void> => {
    logger.info("Seeding categories...");

    await db.withTransactionAsync(async () => {
        for (const cat of CANONICAL_CATEGORIES) {
            await db.runAsync(
                `INSERT OR IGNORE INTO categories (id, title, icon, description, sort_order)
                 VALUES (?, ?, ?, ?, ?)`,
                [cat.id, cat.title, cat.icon, cat.description, cat.sort_order]
            );
        }

        for (const sub of CANONICAL_SUB_CATEGORIES) {
            await db.runAsync(
                `INSERT OR IGNORE INTO sub_categories (id, category_id, title, sort_order)
                 VALUES (?, ?, ?, ?)`,
                [sub.id, sub.category_id, sub.title, sub.sort_order]
            );
        }
    });

    logger.info(
        `Seeded ${CANONICAL_CATEGORIES.length} categories, ${CANONICAL_SUB_CATEGORIES.length} sub-categories`
    );
};
