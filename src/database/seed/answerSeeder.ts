/**
 * Answer seeder.
 *
 * Inserts MCQ answer options (correct + incorrect) for all test_civic
 * questions that were successfully seeded into the `questions` table.
 *
 * Strategy:
 *  - Fetch question IDs present in the DB (question may have been merged/
 *    updated by questionSeeder, so we look up current IDs).
 *  - For each test_civic question, insert 1 correct + N incorrect answers.
 *  - DELETE + re-insert on re-seed (idempotent via cascade delete).
 *
 * NOTE: This seeder must run AFTER questionSeeder.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import { getTestCivicQuestionIdsFromFiles } from "./questionSeeder";
import { createLogger } from "../../shared/utils/logger";

const logger = createLogger("AnswerSeeder");

export const seedAnswers = async (db: SQLiteDatabase): Promise<void> => {
    logger.info("Seeding MCQ answers...");

    const answerMap = getTestCivicQuestionIdsFromFiles();
    let totalInserted = 0;
    let skippedMissing = 0;

    for (const [questionId, answerData] of answerMap.entries()) {
        // Verify this question actually made it into the DB
        // (it might have been deduplicated into a different id slot)
        const exists = await db.getFirstAsync<{ id: string }>(
            "SELECT id FROM questions WHERE id = ? AND source = 'test_civic'",
            [questionId]
        );

        if (!exists) {
            // The question was merged under a different ID (richer version won).
            // Skip — the winning question's answers are handled by its own entry.
            skippedMissing++;
            continue;
        }

        // Delete existing answers before re-inserting (idempotent re-seed)
        await db.runAsync("DELETE FROM answers WHERE question_id = ?", [
            questionId,
        ]);

        // Insert correct answer
        await db.runAsync(
            "INSERT INTO answers (question_id, text, is_correct) VALUES (?, ?, 1)",
            [questionId, answerData.correctAnswer]
        );
        totalInserted++;

        // Insert incorrect answers
        for (const wrong of answerData.incorrectAnswers) {
            await db.runAsync(
                "INSERT INTO answers (question_id, text, is_correct) VALUES (?, ?, 0)",
                [questionId, wrong]
            );
            totalInserted++;
        }
    }

    logger.info(
        `Answers seeded — ${totalInserted} answer rows, ${skippedMissing} questions skipped (merged)`
    );
};
