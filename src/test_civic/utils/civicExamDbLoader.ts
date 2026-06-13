/**
 * Civic exam data loader — DB version.
 *
 * Reads MCQ questions + answers from the SQLite database and transforms them
 * into the CivicExamQuestionWithOptions shape that the existing civic exam
 * engine expects. This replaces loadCivicExamQuestions() from the JSON loader.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import { getCivicExamQuestions } from "../../database/repositories/questionRepository";
import type { CivicExamQuestionWithOptions } from "./civicExamQuestionUtils";
import type { CivicExamTopic, CivicExamSubTopic } from "../types";
import { createLogger } from "../../shared/utils/logger";

const logger = createLogger("CivicExamDbLoader");

/**
 * Maps database category_id → CivicExamTopic (the type the existing engine uses).
 */
const CATEGORY_TO_TOPIC: Record<string, CivicExamTopic> = {
    principes_et_valeurs: "principles_values",
    system_et_politique: "institutional_political",
    droits_et_devoirs: "rights_duties",
    histoire_geographie_culture: "history_geography_culture",
    vivre_en_france: "living_society",
};

/**
 * Maps database sub_category_id → CivicExamSubTopic.
 */
const SUBCATEGORY_TO_SUBTOPIC: Record<string, CivicExamSubTopic> = {
    devise_symboles: "devise_symboles",
    laicite: "laicite",
    valeurs_republicaines: "situational_principles",
    democratie_vote: "democracy_vote",
    organisation_republique: "organization_republic",
    administration_locale: "organization_republic",
    institutions_europeennes: "european_institutions",
    droits_fondamentaux: "fundamental_rights",
    ddhc: "fundamental_rights",
    obligations_devoirs: "obligations_duties",
    droits_situationnels: "situational_rights",
    reperes_historiques: "historical_periods",
    geographie_territoires: "territories_geography",
    heritage_culturel: "heritage",
    france_europe_monde: "territories_geography",
    vie_personnelle: "residence",
    sante: "healthcare",
    travail: "work",
    autorite_parentale_education: "parental_authority_education",
};

const CIVIC_ID_OFFSET = 1_000_000;

/**
 * Loads all test_civic questions with their MCQ answers from the DB,
 * and transforms them into CivicExamQuestionWithOptions[].
 *
 * Pass `totalCount: 99999` to load the entire question pool (no limit).
 * The civic exam session manager selects/shuffles the 40 it needs.
 */
export const loadCivicExamQuestionsFromDb = async (
    db: SQLiteDatabase
): Promise<CivicExamQuestionWithOptions[]> => {
    try {
        const rows = await getCivicExamQuestions(db, {
            totalCount: 99999, // load full pool
            shuffle: false,    // session manager does the shuffling
        });

        const result: CivicExamQuestionWithOptions[] = [];

        for (const row of rows) {
            const topic = CATEGORY_TO_TOPIC[row.category_id];
            if (!topic) {
                logger.warn(
                    `Unknown category_id "${row.category_id}" for question ${row.id} — skipping`
                );
                continue;
            }

            const subTopic = row.sub_category_id
                ? SUBCATEGORY_TO_SUBTOPIC[row.sub_category_id]
                : undefined;

            // Build options array from answer rows
            // DB stores correct answer with is_correct=1, incorrect with is_correct=0
            const correctRow = row.answers.find((a) => a.is_correct === 1);
            const incorrectRows = row.answers.filter((a) => a.is_correct === 0);

            if (!correctRow) {
                logger.warn(
                    `Question ${row.id} has no correct answer in DB — skipping`
                );
                continue;
            }

            const options = [
                correctRow.text,
                ...incorrectRows.map((a) => a.text),
            ];

            // correctAnswer is the index (0) of the correct option before shuffling
            // The session manager shuffles options independently
            const correctAnswer = 0;

            // Parse a numeric base for the legacy ID format the exam engine expects
            const idMatch = row.id.match(/\d+/);
            const baseNumber = idMatch ? parseInt(idMatch[0], 10) : 0;

            result.push({
                id: CIVIC_ID_OFFSET + baseNumber,
                question: row.question,
                explanation: row.explanation,
                image: row.image_path ?? undefined,
                categoryId: "civic_exam",
                categoryTitle: "Examen Civique",
                topic,
                subTopic: subTopic as CivicExamSubTopic,
                questionType:
                    row.question_type === "situational"
                        ? "situational"
                        : "knowledge",
                options,
                correctAnswer,
                explanationOptions: [],
                correctExplanationAnswer: undefined,
            });
        }

        logger.info(
            `Loaded ${result.length} civic exam questions from database`
        );
        return result;
    } catch (error) {
        logger.warn("Failed to load civic exam questions from DB:", error);
        return [];
    }
};
