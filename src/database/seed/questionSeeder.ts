/**
 * Question seeder.
 *
 * Reads all JSON files from each source (formation, new_livret, test_civic),
 * normalises the data to the unified schema, deduplicates by content
 * fingerprint (keeping the richest version), then bulk-inserts into the
 * `questions` table.
 *
 * Duplicate detection strategy:
 *  1. Before inserting, check if a row with the same content_fingerprint
 *     already exists.
 *  2. If it does, compare richness scores.
 *  3. If the new candidate is richer, UPDATE the existing row.
 *  4. Otherwise, skip.
 *
 * The test_civic questions are handled separately because they carry MCQ
 * answers — those are inserted by answerSeeder after this seeder runs.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import { computeFingerprint } from "../utils/fingerprintAsync";
import { richnessScore, pickRichest } from "../utils/richnessScore";
import {
    FILE_TO_CATEGORY_MAP,
    FILE_TO_SUBCATEGORY_MAP,
} from "./categorySeeder";
import { createLogger } from "../../shared/utils/logger";
import type { QuestionSource, QuestionType } from "../types";

const logger = createLogger("QuestionSeeder");

// ─────────────────────────────────────────────────────────────────────────────
// Raw JSON shapes (mirrors the actual file structures)
// ─────────────────────────────────────────────────────────────────────────────

interface FormationRawQuestion {
    id: string;
    question: string;
    explanation: string;
    image?: string | null;
}

interface FormationRawFile {
    id: string;
    title: string;
    description?: string;
    questions: FormationRawQuestion[];
}

interface NewLivretRawQuestion {
    id: string;
    question: string;
    explanation: string;
    image?: string | null;
}

interface NewLivretRawFile {
    id: string;
    theme?: string;
    title: string;
    icon?: string;
    description?: string;
    questions: NewLivretRawQuestion[];
}

interface TestCivicRawQuestion {
    id: string;
    question: string;
    correctAnswer: string;
    incorrectAnswers: string[];
    explanation: string;
    subTheme?: string;
    questionType?: QuestionType;
}

interface TestCivicRawFile {
    themeId?: string;
    themeTitle?: string;
    questions: TestCivicRawQuestion[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Normalised intermediate type
// ─────────────────────────────────────────────────────────────────────────────

interface NormalisedQuestion {
    id: string;
    category_id: string;
    sub_category_id: string | null;
    question: string;
    explanation: string;
    image_path: string | null;
    source: QuestionSource;
    question_type: QuestionType | null;
    sort_order: number;
    content_fingerprint: string;
    /** Whether MCQ answer rows exist for this question */
    hasAnswers: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Mapping: test_civic subTheme strings → sub_category_id
// ─────────────────────────────────────────────────────────────────────────────

const SUBTHEME_TO_SUBCATEGORY: Record<string, string> = {
    // droits_et_devoirs
    fundamental_rights: "droits_fondamentaux",
    obligations_duties: "obligations_devoirs",
    situational_rights: "droits_situationnels",
    // system_et_politique
    democracy_vote: "democratie_vote",
    organization_republic: "organisation_republique",
    european_institutions: "institutions_europeennes",
    // principes_et_valeurs
    devise_symboles: "devise_symboles",
    laicite: "laicite",
    situational_principles: "valeurs_republicaines",
    // histoire_geographie_culture
    historical_periods: "reperes_historiques",
    territories_geography: "geographie_territoires",
    heritage: "heritage_culturel",
    // vivre_en_france
    residence: "vie_personnelle",
    healthcare: "sante",
    work: "travail",
    parental_authority_education: "autorite_parentale_education",
};

// ─────────────────────────────────────────────────────────────────────────────
// Source data (all static requires — bundled with the app)
// ─────────────────────────────────────────────────────────────────────────────

const FORMATION_FILES: Record<string, FormationRawFile> = {
    "formation/principes_et_valeurs": require("../../data/knowledge/formation/principes_et_valeurs.json"),
    "formation/histoire_geographie_et_culture": require("../../data/knowledge/formation/histoire_geographie_et_culture.json"),
    "formation/droits_et_devoirs": require("../../data/knowledge/formation/droits_et_devoirs.json"),
    "formation/system_et_politique": require("../../data/knowledge/formation/system_et_politique.json"),
    "formation/vivre_dans_la_societe_francaise": require("../../data/knowledge/formation/vivre_dans_la_societe_francaise.json"),
};

const NEW_LIVRET_FILES: Record<string, NewLivretRawFile> = {
    "new_livret/administration_locale": require("../../data/knowledge/new_livret/administration_locale.json"),
    "new_livret/arts_culture_sports": require("../../data/knowledge/new_livret/arts_culture_sports.json"),
    "new_livret/ddhc": require("../../data/knowledge/new_livret/ddhc.json"),
    "new_livret/democratie_politique": require("../../data/knowledge/new_livret/democratie_politique.json"),
    "new_livret/droits_devoirs": require("../../data/knowledge/new_livret/droits_devoirs.json"),
    "new_livret/france_europe_monde": require("../../data/knowledge/new_livret/france_europe_monde.json"),
    "new_livret/geographie_sites": require("../../data/knowledge/new_livret/geographie_sites.json"),
    "new_livret/principes_valeurs": require("../../data/knowledge/new_livret/principes_valeurs.json"),
    "new_livret/reperes_historiques": require("../../data/knowledge/new_livret/reperes_historiques.json"),
    "new_livret/vie_personnelle_integration": require("../../data/knowledge/new_livret/vie_personnelle_integration.json"),
};

const TEST_CIVIC_FILES: Record<string, TestCivicRawFile> = {
    "test_civic/principes_et_valeurs": require("../../data/test_civic/principes_et_valeurs.json"),
    "test_civic/system_et_politique": require("../../data/test_civic/system_et_politique.json"),
    "test_civic/droits_et_devoirs": require("../../data/test_civic/droits_et_devoirs.json"),
    "test_civic/histoire_geographie_et_culture": require("../../data/test_civic/histoire_geographie_et_culture.json"),
    "test_civic/hist_geo_part1": require("../../data/test_civic/hist_geo_part1.json"),
    "test_civic/hist_geo_part2": require("../../data/test_civic/hist_geo_part2.json"),
    "test_civic/vivre_dans_la_societe_francaise": require("../../data/test_civic/vivre_dans_la_societe_francaise.json"),
};

// ─────────────────────────────────────────────────────────────────────────────
// Normalisation helpers
// ─────────────────────────────────────────────────────────────────────────────

const normaliseFormationQuestions = async (
    fileKey: string,
    file: FormationRawFile
): Promise<NormalisedQuestion[]> => {
    const categoryId = FILE_TO_CATEGORY_MAP[fileKey];
    const results: NormalisedQuestion[] = [];

    for (let i = 0; i < file.questions.length; i++) {
        const q = file.questions[i];
        if (!q.question || !q.explanation) continue;

        const fingerprint = await computeFingerprint(q.question);
        results.push({
            id: q.id,
            category_id: categoryId,
            sub_category_id: null,
            question: q.question,
            explanation: q.explanation,
            image_path: q.image ?? null,
            source: "formation",
            question_type: null,
            sort_order: i,
            content_fingerprint: fingerprint,
            hasAnswers: false,
        });
    }
    return results;
};

const normaliseNewLivretQuestions = async (
    fileKey: string,
    file: NewLivretRawFile
): Promise<NormalisedQuestion[]> => {
    const categoryId = FILE_TO_CATEGORY_MAP[fileKey];
    const subCategoryId = FILE_TO_SUBCATEGORY_MAP[fileKey] ?? null;
    const results: NormalisedQuestion[] = [];

    for (let i = 0; i < file.questions.length; i++) {
        const q = file.questions[i];
        if (!q.question || !q.explanation) continue;

        const fingerprint = await computeFingerprint(q.question);
        results.push({
            id: q.id,
            category_id: categoryId,
            sub_category_id: subCategoryId,
            question: q.question,
            explanation: q.explanation,
            image_path: q.image ?? null,
            source: "new_livret",
            question_type: null,
            sort_order: i,
            content_fingerprint: fingerprint,
            hasAnswers: false,
        });
    }
    return results;
};

const normaliseTestCivicQuestions = async (
    fileKey: string,
    file: TestCivicRawFile
): Promise<NormalisedQuestion[]> => {
    const categoryId = FILE_TO_CATEGORY_MAP[fileKey];
    const results: NormalisedQuestion[] = [];

    for (let i = 0; i < file.questions.length; i++) {
        const q = file.questions[i];
        if (!q.question || !q.explanation) continue;

        const subCategoryId = q.subTheme
            ? (SUBTHEME_TO_SUBCATEGORY[q.subTheme] ?? null)
            : null;

        const fingerprint = await computeFingerprint(q.question);
        results.push({
            id: q.id,
            category_id: categoryId,
            sub_category_id: subCategoryId,
            question: q.question,
            // Test civic explanation is often shorter; use correctAnswer to
            // enrich if the explanation is missing
            explanation: q.explanation || q.correctAnswer,
            image_path: null,
            source: "test_civic",
            question_type: q.questionType ?? null,
            sort_order: i,
            content_fingerprint: fingerprint,
            hasAnswers: true, // MCQ answers always present in test_civic
        });
    }
    return results;
};

// ─────────────────────────────────────────────────────────────────────────────
// Upsert logic: insert or update if richer
// ─────────────────────────────────────────────────────────────────────────────

const upsertQuestion = async (
    db: SQLiteDatabase,
    q: NormalisedQuestion
): Promise<"inserted" | "updated" | "skipped"> => {
    const existing = await db.getFirstAsync<{
        id: string;
        explanation: string;
        image_path: string | null;
        source: QuestionSource;
    }>(
        "SELECT id, explanation, image_path, source FROM questions WHERE content_fingerprint = ?",
        [q.content_fingerprint]
    );

    if (!existing) {
        await db.runAsync(
            `INSERT INTO questions
                (id, category_id, sub_category_id, question, explanation,
                 image_path, source, question_type, sort_order, content_fingerprint)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                q.id,
                q.category_id,
                q.sub_category_id,
                q.question,
                q.explanation,
                q.image_path,
                q.source,
                q.question_type,
                q.sort_order,
                q.content_fingerprint,
            ]
        );
        return "inserted";
    }

    // Compare richness
    const existingScored = {
        question: q.question,
        explanation: existing.explanation,
        image_path: existing.image_path,
        source: existing.source as QuestionSource,
        hasAnswers: existing.source === "test_civic",
    };
    const winner = pickRichest(existingScored, {
        question: q.question,
        explanation: q.explanation,
        image_path: q.image_path,
        source: q.source,
        hasAnswers: q.hasAnswers,
    });

    if (winner === existingScored) {
        return "skipped"; // existing is richer or equal
    }

    // New candidate is richer: update non-ID fields
    await db.runAsync(
        `UPDATE questions SET
            category_id     = ?,
            sub_category_id = ?,
            explanation     = ?,
            image_path      = ?,
            source          = ?,
            question_type   = ?
         WHERE content_fingerprint = ?`,
        [
            q.category_id,
            q.sub_category_id,
            q.explanation,
            q.image_path,
            q.source,
            q.question_type,
            q.content_fingerprint,
        ]
    );
    return "updated";
};

// ─────────────────────────────────────────────────────────────────────────────
// Main seeder
// ─────────────────────────────────────────────────────────────────────────────

export const seedQuestions = async (db: SQLiteDatabase): Promise<void> => {
    logger.info("Seeding questions...");
    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    // Process formation
    for (const [fileKey, file] of Object.entries(FORMATION_FILES)) {
        const questions = await normaliseFormationQuestions(fileKey, file);
        for (const q of questions) {
            const result = await upsertQuestion(db, q);
            if (result === "inserted") inserted++;
            else if (result === "updated") updated++;
            else skipped++;
        }
    }

    // Process new_livret
    for (const [fileKey, file] of Object.entries(NEW_LIVRET_FILES)) {
        const questions = await normaliseNewLivretQuestions(fileKey, file);
        for (const q of questions) {
            const result = await upsertQuestion(db, q);
            if (result === "inserted") inserted++;
            else if (result === "updated") updated++;
            else skipped++;
        }
    }

    // Process test_civic
    for (const [fileKey, file] of Object.entries(TEST_CIVIC_FILES)) {
        const questions = await normaliseTestCivicQuestions(fileKey, file);
        for (const q of questions) {
            const result = await upsertQuestion(db, q);
            if (result === "inserted") inserted++;
            else if (result === "updated") updated++;
            else skipped++;
        }
    }

    logger.info(
        `Questions seeded — inserted: ${inserted}, updated (richer): ${updated}, skipped (duplicate): ${skipped}`
    );
};

/**
 * Exported for use by the answer seeder — returns all test_civic
 * question IDs that were successfully written to the DB.
 */
export const getTestCivicQuestionIdsFromFiles = (): Map<
    string,
    { correctAnswer: string; incorrectAnswers: string[] }
> => {
    const map = new Map<
        string,
        { correctAnswer: string; incorrectAnswers: string[] }
    >();
    for (const file of Object.values(TEST_CIVIC_FILES)) {
        for (const q of file.questions) {
            if (q.id && q.correctAnswer) {
                map.set(q.id, {
                    correctAnswer: q.correctAnswer,
                    incorrectAnswers: q.incorrectAnswers ?? [],
                });
            }
        }
    }
    return map;
};
