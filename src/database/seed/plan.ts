/**
 * Builds every row the seed inserts, shared by the app seeder and
 * scripts/seedDatabase.ts so both produce the same database.
 */

import type {
    CategoryRow,
    ChapterRow,
    QuestionRow,
    SectionKeywordRow,
    SectionRow,
} from "../types";
import { normalizeQuestionText } from "../utils/fingerprint";
import {
    CANONICAL_CATEGORIES,
    CHAPTER_TO_CATEGORY_MAP,
    PERSONAL_CATEGORY_ID,
} from "./categories";
import {
    LIVRET_QA_DIRECTORY,
    loadSeedSources,
    PERSONAL_QUESTIONS_FILE,
    type LivretQaSection,
    type SeedSources,
} from "./sources";

export interface SeedRows {
    readonly categories: readonly CategoryRow[];
    readonly chapters: readonly ChapterRow[];
    readonly sections: readonly SectionRow[];
    readonly sectionKeywords: readonly SectionKeywordRow[];
    readonly questions: readonly QuestionRow[];
}

/** Question text -> SHA-256 hex of its normalised form. */
export type Fingerprints = ReadonlyMap<string, string>;

const fingerprintOf = (
    fingerprints: Fingerprints,
    question: string
): string => {
    const fingerprint = fingerprints.get(question);
    if (fingerprint === undefined) {
        throw new Error(`No fingerprint for question "${question}"`);
    }
    return fingerprint;
};

const checkText = (
    q: { id: string; question: string; explanation: string },
    place: string
): void => {
    if (!q.question.trim() || !q.explanation.trim()) {
        throw new Error(`Question ${q.id} in ${place} has empty text`);
    }
};

const allQuestionTexts = (sources: SeedSources): string[] => [
    ...sources.personal.questions.map((q) => q.question),
    ...Object.values(sources.livretQa).flatMap((file) =>
        Object.values(file.sections).flatMap((s) =>
            s.questions.map((q) => q.question)
        )
    ),
];

/** Hashes every question text of `sources` concurrently with `sha256`. */
export const fingerprintQuestions = async (
    sha256: (text: string) => Promise<string>,
    sources: SeedSources = loadSeedSources()
): Promise<Fingerprints> => {
    const texts = [...new Set(allQuestionTexts(sources))];
    const hashes = await Promise.all(
        texts.map((text) => sha256(normalizeQuestionText(text)))
    );
    return new Map(texts.map((text, i) => [text, hashes[i]]));
};

// ─────────────────────────────────────────────────────────────────────────────
// vie_personnelle
// ─────────────────────────────────────────────────────────────────────────────

const personalQuestionRows = (
    sources: SeedSources,
    fingerprints: Fingerprints
): QuestionRow[] =>
    sources.personal.questions.map((q, i) => {
        checkText(q, PERSONAL_QUESTIONS_FILE);
        return {
            id: q.id,
            category_id: PERSONAL_CATEGORY_ID,
            section_id: null,
            question: q.question,
            explanation: q.explanation,
            source: "vie_personnelle",
            source_file: PERSONAL_QUESTIONS_FILE,
            source_page_start: null,
            source_page_end: null,
            sort_order: i,
            content_fingerprint: fingerprintOf(fingerprints, q.question),
        };
    });

// ─────────────────────────────────────────────────────────────────────────────
// livret_2026
// ─────────────────────────────────────────────────────────────────────────────

/** Fails unless every keyword occurs in the section body, ignoring case. */
const checkKeywords = (
    sectionId: string,
    body: string,
    keywords: readonly string[]
) => {
    const foldedBody = body.toLowerCase();
    const seen = new Set<string>();
    for (const keyword of keywords) {
        const folded = keyword.toLowerCase();
        if (seen.has(folded)) {
            throw new Error(`Keyword "${keyword}" repeated in ${sectionId}`);
        }
        seen.add(folded);
        if (!foldedBody.includes(folded)) {
            throw new Error(`Keyword "${keyword}" not in body of ${sectionId}`);
        }
    }
};

const livretSectionQuestionRows = (
    section: SectionRow,
    qa: LivretQaSection,
    categoryId: string,
    fingerprints: Fingerprints
): QuestionRow[] =>
    qa.questions.map((q, i) => {
        checkText(q, section.id);
        if (
            q.page_start > q.page_end ||
            q.page_start < section.page_start ||
            q.page_end > section.page_end
        ) {
            throw new Error(
                `Question ${q.id} pages ${q.page_start}-${q.page_end} are outside ` +
                    `${section.id} (${section.page_start}-${section.page_end})`
            );
        }
        return {
            id: q.id,
            category_id: categoryId,
            section_id: section.id,
            question: q.question,
            explanation: q.explanation,
            source: "livret_2026",
            source_file: `${LIVRET_QA_DIRECTORY}${section.chapter_id}.json`,
            source_page_start: q.page_start,
            source_page_end: q.page_end,
            sort_order: i,
            content_fingerprint: fingerprintOf(fingerprints, q.question),
        };
    });

const livretRows = (
    sources: SeedSources,
    fingerprints: Fingerprints
): { questions: QuestionRow[]; keywords: SectionKeywordRow[] } => {
    const sectionsById = new Map(
        sources.structure.sections.map((s) => [s.id, s])
    );
    const questions: QuestionRow[] = [];
    const keywords: SectionKeywordRow[] = [];
    for (const [chapterId, file] of Object.entries(sources.livretQa)) {
        const categoryId = CHAPTER_TO_CATEGORY_MAP[chapterId];
        if (categoryId === undefined) {
            throw new Error(`Q&A file for unknown chapter "${chapterId}"`);
        }
        for (const [sectionId, qa] of Object.entries(file.sections)) {
            const section = sectionsById.get(sectionId);
            if (section?.chapter_id !== chapterId || section.body === null) {
                throw new Error(
                    `Q&A of chapter ${chapterId} names "${sectionId}", which is not a section with text in that chapter`
                );
            }
            checkKeywords(sectionId, section.body, qa.keywords);
            keywords.push(
                ...qa.keywords.map((keyword) => ({
                    section_id: sectionId,
                    keyword,
                }))
            );
            questions.push(
                ...livretSectionQuestionRows(
                    section,
                    qa,
                    categoryId,
                    fingerprints
                )
            );
        }
    }
    return { questions, keywords };
};

// ─────────────────────────────────────────────────────────────────────────────
// Checks and entry point
// ─────────────────────────────────────────────────────────────────────────────

const checkUniqueIds = (questions: readonly QuestionRow[]): void => {
    const seen = new Set<string>();
    for (const q of questions) {
        if (seen.has(q.id))
            throw new Error(`Question id ${q.id} is used twice`);
        seen.add(q.id);
    }
};

const checkUniqueTexts = (questions: readonly QuestionRow[]): void => {
    const seen = new Map<string, string>();
    for (const q of questions) {
        const other = seen.get(q.content_fingerprint);
        if (other !== undefined) {
            throw new Error(`Questions ${other} and ${q.id} are the same`);
        }
        seen.set(q.content_fingerprint, q.id);
    }
};

/** Returns the rows of every seeded table; fails on invalid source data. */
export const buildSeedRows = (
    fingerprints: Fingerprints,
    sources: SeedSources = loadSeedSources()
): SeedRows => {
    const livret = livretRows(sources, fingerprints);
    const questions = [
        ...livret.questions,
        ...personalQuestionRows(sources, fingerprints),
    ];
    checkUniqueIds(questions);
    checkUniqueTexts(questions);
    return {
        categories: CANONICAL_CATEGORIES,
        chapters: sources.structure.chapters,
        sections: sources.structure.sections,
        sectionKeywords: livret.keywords,
        questions,
    };
};
