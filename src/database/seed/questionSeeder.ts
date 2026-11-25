/**
 * Question seeder.
 *
 * Reads the formation and new_livret JSON files, deduplicates by content
 * fingerprint (keeping the richest version), then inserts into `questions`.
 * On a fingerprint clash the richer candidate UPDATEs the existing row.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import { computeFingerprint } from "../utils/fingerprintAsync";
import { pickRichest } from "../utils/richnessScore";
import {
    FILE_TO_CATEGORY_MAP,
    FILE_TO_SUBCATEGORY_MAP,
} from "./categorySeeder";
import { createLogger } from "../../shared/utils/logger";
import type { QuestionSource } from "../types";

const logger = createLogger("QuestionSeeder");

// ─────────────────────────────────────────────────────────────────────────────
// Raw JSON shape (formation and new_livret files share it)
// ─────────────────────────────────────────────────────────────────────────────

interface RawQuestion {
    id: string;
    question: string;
    explanation: string;
    image?: string | null;
}

interface RawQuestionFile {
    id: string;
    title: string;
    questions: RawQuestion[];
}

interface NormalisedQuestion {
    id: string;
    category_id: string;
    sub_category_id: string | null;
    question: string;
    explanation: string;
    image_path: string | null;
    source: QuestionSource;
    source_file: string;
    sort_order: number;
    content_fingerprint: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Source data (all static requires — bundled with the app)
// ─────────────────────────────────────────────────────────────────────────────

const FORMATION_FILES: Record<string, RawQuestionFile> = {
    "formation/principes_et_valeurs": require("../../data/knowledge/formation/principes_et_valeurs.json"),
    "formation/histoire_geographie_et_culture": require("../../data/knowledge/formation/histoire_geographie_et_culture.json"),
    "formation/droits_et_devoirs": require("../../data/knowledge/formation/droits_et_devoirs.json"),
    "formation/system_et_politique": require("../../data/knowledge/formation/system_et_politique.json"),
    "formation/vivre_dans_la_societe_francaise": require("../../data/knowledge/formation/vivre_dans_la_societe_francaise.json"),
};

const NEW_LIVRET_FILES: Record<string, RawQuestionFile> = {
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

// ─────────────────────────────────────────────────────────────────────────────
// Normalisation
// ─────────────────────────────────────────────────────────────────────────────

const normaliseFile = async (
    fileKey: string,
    file: RawQuestionFile,
    source: QuestionSource
): Promise<NormalisedQuestion[]> => {
    const results: NormalisedQuestion[] = [];
    for (let i = 0; i < file.questions.length; i++) {
        const q = file.questions[i];
        if (!q.question || !q.explanation) continue;

        results.push({
            id: q.id,
            category_id: FILE_TO_CATEGORY_MAP[fileKey],
            sub_category_id: FILE_TO_SUBCATEGORY_MAP[fileKey] ?? null,
            question: q.question,
            explanation: q.explanation,
            image_path: q.image ?? null,
            source,
            source_file: `src/data/knowledge/${fileKey}.json`,
            sort_order: i,
            content_fingerprint: await computeFingerprint(q.question),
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
        explanation: string;
        image_path: string | null;
        source: QuestionSource;
    }>(
        "SELECT explanation, image_path, source FROM questions WHERE content_fingerprint = ?",
        [q.content_fingerprint]
    );

    if (!existing) {
        await db.runAsync(
            `INSERT INTO questions
                (id, category_id, sub_category_id, question, explanation,
                 image_path, source, sort_order, content_fingerprint,
                 source_file, needs_review)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            [
                q.id,
                q.category_id,
                q.sub_category_id,
                q.question,
                q.explanation,
                q.image_path,
                q.source,
                q.sort_order,
                q.content_fingerprint,
                q.source_file,
            ]
        );
        return "inserted";
    }

    const existingScored = { question: q.question, ...existing };
    if (pickRichest(existingScored, q) === existingScored) {
        return "skipped"; // existing is richer or equal
    }

    await db.runAsync(
        `UPDATE questions SET
            category_id     = ?,
            sub_category_id = ?,
            explanation     = ?,
            image_path      = ?,
            source          = ?,
            source_file     = ?
         WHERE content_fingerprint = ?`,
        [
            q.category_id,
            q.sub_category_id,
            q.explanation,
            q.image_path,
            q.source,
            q.source_file,
            q.content_fingerprint,
        ]
    );
    return "updated";
};

// ─────────────────────────────────────────────────────────────────────────────
// Main seeder
// ─────────────────────────────────────────────────────────────────────────────

const SOURCES: readonly [QuestionSource, Record<string, RawQuestionFile>][] = [
    ["formation", FORMATION_FILES],
    ["new_livret", NEW_LIVRET_FILES],
];

export const seedQuestions = async (db: SQLiteDatabase): Promise<void> => {
    logger.info("Seeding questions...");
    const counts = { inserted: 0, updated: 0, skipped: 0 };

    for (const [source, files] of SOURCES) {
        for (const [fileKey, file] of Object.entries(files)) {
            for (const q of await normaliseFile(fileKey, file, source)) {
                counts[await upsertQuestion(db, q)]++;
            }
        }
    }

    logger.info(
        `Questions seeded — inserted: ${counts.inserted}, updated (richer): ${counts.updated}, skipped (duplicate): ${counts.skipped}`
    );
};
