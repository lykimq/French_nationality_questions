/**
 * Read queries for the questions and the livret chapters and sections.
 */

import type { SQLiteDatabase } from "expo-sqlite";
import type {
    ChapterRow,
    QuestionRow,
    QuestionSource,
    SectionRow,
} from "../types";

// sections.sort_order runs through the whole livret, so it also orders chapters.
const READING_ORDER = `ORDER BY
    CASE q.source
        WHEN 'livret_2026' THEN 1
        ELSE 2
    END ASC,
    s.sort_order ASC,
    q.sort_order ASC`;

export const CHAPTERS_SQL = "SELECT * FROM chapters ORDER BY sort_order ASC";

/** A section without its text, as the question lists show it. */
export type SectionHeadingRow = Pick<
    SectionRow,
    "id" | "chapter_id" | "level" | "title"
>;

export const SECTION_HEADINGS_SQL = `
    SELECT id, chapter_id, level, title FROM sections ORDER BY sort_order ASC`;

/** A question with its section's chapter and title; both NULL without a section. */
export interface OrderedQuestionRow extends QuestionRow {
    readonly chapter_id: string | null;
    readonly section_title: string | null;
}

export const ORDERED_QUESTIONS_SQL = `
    SELECT q.*, s.chapter_id, s.title AS section_title
    FROM questions q
    LEFT JOIN sections s ON s.id = q.section_id
    ${READING_ORDER}`;

export const getChapters = (
    db: SQLiteDatabase
): Promise<readonly ChapterRow[]> => db.getAllAsync<ChapterRow>(CHAPTERS_SQL);

export const getSectionHeadings = (
    db: SQLiteDatabase
): Promise<readonly SectionHeadingRow[]> =>
    db.getAllAsync<SectionHeadingRow>(SECTION_HEADINGS_SQL);

/** Returns every question in reading order: the livret, then personal ones. */
export const getOrderedQuestions = (
    db: SQLiteDatabase
): Promise<readonly OrderedQuestionRow[]> =>
    db.getAllAsync<OrderedQuestionRow>(ORDERED_QUESTIONS_SQL);

/** One question with the titles and keywords the search screen matches on. */
export interface SearchCatalogRow {
    readonly id: string;
    readonly question: string;
    readonly explanation: string;
    readonly source: QuestionSource;
    readonly chapter_id: string | null;
    readonly chapter_title: string | null;
    readonly section_title: string | null;
    /** Keywords of the question's section, space-separated. */
    readonly keywords: string | null;
}

// Matching runs in memory because SQLite LIKE does not fold accents.
export const SEARCH_CATALOG_SQL = `
    SELECT q.id, q.question, q.explanation, q.source,
           s.chapter_id, c.title AS chapter_title,
           s.title AS section_title, k.keywords
    FROM questions q
    LEFT JOIN sections s ON s.id = q.section_id
    LEFT JOIN chapters c ON c.id = s.chapter_id
    LEFT JOIN (SELECT section_id, group_concat(keyword, ' ') AS keywords
               FROM section_keywords GROUP BY section_id) k
        ON k.section_id = q.section_id
    ${READING_ORDER}`;

export const getSearchCatalogRows = async (
    db: SQLiteDatabase
): Promise<readonly SearchCatalogRow[]> =>
    db.getAllAsync<SearchCatalogRow>(SEARCH_CATALOG_SQL);
