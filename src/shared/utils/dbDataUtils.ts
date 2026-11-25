/**
 * Builds the question groups the screens list from the database rows.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import {
    getChapters,
    getOrderedQuestions,
    getSectionHeadings,
    type OrderedQuestionRow,
    type SectionHeadingRow,
} from "../../database/repositories/questionRepository";
import type { ChapterRow } from "../../database/types";
import type { QuestionGroup, QuestionsData } from "../../types/questionsData";
import type { Question } from "../../welcome/types";
import { groupIdOf, PERSONAL_GROUP } from "./questionGroups";

const toQuestion = (row: OrderedQuestionRow): Question => ({
    id: row.id,
    question: row.question,
    explanation: row.explanation,
    sectionId: row.section_id ?? undefined,
    sectionTitle: row.section_title ?? undefined,
});

const countBy = <T>(items: readonly T[], keyOf: (item: T) => string) => {
    const counts = new Map<string, number>();
    for (const item of items) {
        counts.set(keyOf(item), (counts.get(keyOf(item)) ?? 0) + 1);
    }
    return counts;
};

const chapterGroup = (
    chapter: ChapterRow,
    sections: readonly SectionHeadingRow[],
    questions: readonly Question[]
): QuestionGroup => {
    const perSection = countBy(questions, (q) => q.sectionId ?? "");
    return {
        id: chapter.id,
        title: chapter.title,
        description: `Livret, pages ${chapter.page_start} à ${chapter.page_end}`,
        icon: "book",
        sections: sections
            .filter((s) => s.chapter_id === chapter.id)
            .map((s) => ({
                id: s.id,
                title: s.title,
                level: s.level,
                questionCount: perSection.get(s.id) ?? 0,
            })),
        questions,
    };
};

/** Returns one group per chapter in livret order, then the personal group. */
export const buildQuestionsData = (
    chapters: readonly ChapterRow[],
    sections: readonly SectionHeadingRow[],
    rows: readonly OrderedQuestionRow[]
): QuestionsData => {
    const byGroup = new Map<string, Question[]>();
    for (const row of rows) {
        const groupId = groupIdOf(row);
        const list = byGroup.get(groupId);
        if (list) list.push(toQuestion(row));
        else byGroup.set(groupId, [toQuestion(row)]);
    }
    const groups: QuestionGroup[] = [
        ...chapters.map((c) =>
            chapterGroup(c, sections, byGroup.get(c.id) ?? [])
        ),
        {
            ...PERSONAL_GROUP,
            sections: [],
            questions: byGroup.get(PERSONAL_GROUP.id) ?? [],
        },
    ];
    return { groups: groups.filter((g) => g.questions.length > 0) };
};

/** Returns every question in the database, grouped by chapter. */
export const loadAllQuestionsFromDb = async (
    db: SQLiteDatabase
): Promise<QuestionsData> =>
    buildQuestionsData(
        await getChapters(db),
        await getSectionHeadings(db),
        await getOrderedQuestions(db)
    );
