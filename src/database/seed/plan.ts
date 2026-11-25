/**
 * Builds every row the seed inserts, shared by the app seeder and
 * scripts/seedDatabase.ts so both produce the same database.
 */

import { DATA_FILES } from "../../shared/config/dataPaths";
import type {
    CategoryRow,
    ChapterRow,
    QuestionRow,
    QuestionSource,
    SectionKeywordRow,
    SectionRow,
    SubCategoryRow,
} from "../types";
import { normalizeQuestionText } from "../utils/fingerprint";
import { pickRichest } from "../utils/richnessScore";
import {
    CANONICAL_CATEGORIES,
    CANONICAL_SUB_CATEGORIES,
    CHAPTER_TO_CATEGORY_MAP,
    FILE_TO_CATEGORY_MAP,
    FILE_TO_SUBCATEGORY_MAP,
} from "./categories";
import {
    LIVRET_QA_DIRECTORY,
    loadSeedSources,
    type LegacySource,
    type LivretQaSection,
    type SeedSources,
} from "./sources";

export interface SeedRows {
    readonly categories: readonly CategoryRow[];
    readonly subCategories: readonly SubCategoryRow[];
    readonly chapters: readonly ChapterRow[];
    readonly sections: readonly SectionRow[];
    readonly sectionKeywords: readonly SectionKeywordRow[];
    readonly questions: readonly QuestionRow[];
}

/** Question text -> SHA-256 hex of its normalised form. */
export type Fingerprints = ReadonlyMap<string, string>;

/** Legacy sources in seed order: on a richness tie the earlier one is kept. */
const LEGACY_BUNDLES: Readonly<
    Record<LegacySource, { DIRECTORY: string; FILES: readonly string[] }>
> = {
    formation: DATA_FILES.FORMATION,
    new_livret: DATA_FILES.SUBCATEGORIES,
};

const needsReview = (source: QuestionSource): 0 | 1 =>
    source === "livret_2026" ? 0 : 1;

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
    ...Object.values(sources.legacy).flatMap((files) =>
        Object.values(files).flatMap((f) => f.questions.map((q) => q.question))
    ),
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
// formation and new_livret
// ─────────────────────────────────────────────────────────────────────────────

const legacyQuestionRows = (
    source: LegacySource,
    sources: SeedSources,
    fingerprints: Fingerprints
): QuestionRow[] => {
    const bundle = LEGACY_BUNDLES[source];
    const files = sources.legacy[source];
    const unlisted = Object.keys(files).filter(
        (n) => !bundle.FILES.includes(n)
    );
    if (unlisted.length > 0) {
        throw new Error(
            `${source} files missing from DATA_FILES: ${unlisted.join(", ")}`
        );
    }
    return bundle.FILES.flatMap((name) => {
        const file = files[name];
        if (file === undefined) {
            throw new Error(
                `${source} file ${name} has no require in sources.ts`
            );
        }
        const fileKey = `${source}/${name.replace(/\.json$/, "")}`;
        const categoryId = FILE_TO_CATEGORY_MAP[fileKey];
        if (categoryId === undefined) {
            throw new Error(`No category for source file ${fileKey}`);
        }
        return file.questions.map((q, i): QuestionRow => {
            checkText(q, fileKey);
            return {
                id: q.id,
                category_id: categoryId,
                sub_category_id: FILE_TO_SUBCATEGORY_MAP[fileKey] ?? null,
                section_id: null,
                question: q.question,
                explanation: q.explanation,
                image_path: q.image ?? null,
                source,
                source_file: `src/data/${bundle.DIRECTORY}${name}`,
                source_page_start: null,
                source_page_end: null,
                needs_review: needsReview(source),
                sort_order: i,
                content_fingerprint: fingerprintOf(fingerprints, q.question),
            };
        });
    });
};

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
            sub_category_id: null,
            section_id: section.id,
            question: q.question,
            explanation: q.explanation,
            image_path: null,
            source: "livret_2026",
            source_file: `${LIVRET_QA_DIRECTORY}${section.chapter_id}.json`,
            source_page_start: q.page_start,
            source_page_end: q.page_end,
            needs_review: needsReview("livret_2026"),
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
// Deduplication and entry point
// ─────────────────────────────────────────────────────────────────────────────

/** Keeps one question per fingerprint: livret_2026 always, else the richest. */
const dedupeQuestions = (
    livret: readonly QuestionRow[],
    legacy: readonly QuestionRow[]
): QuestionRow[] => {
    const kept = new Map<string, QuestionRow>();
    for (const q of livret) {
        const other = kept.get(q.content_fingerprint);
        if (other !== undefined) {
            throw new Error(
                `livret_2026 questions ${other.id} and ${q.id} are the same`
            );
        }
        kept.set(q.content_fingerprint, q);
    }
    for (const q of legacy) {
        const other = kept.get(q.content_fingerprint);
        if (other === undefined) {
            kept.set(q.content_fingerprint, q);
        } else if (other.source !== "livret_2026") {
            kept.set(q.content_fingerprint, pickRichest(other, q));
        }
    }
    return [...kept.values()];
};

const checkUniqueIds = (questions: readonly QuestionRow[]): void => {
    const seen = new Set<string>();
    for (const q of questions) {
        if (seen.has(q.id))
            throw new Error(`Question id ${q.id} is used twice`);
        seen.add(q.id);
    }
};

/** Returns the rows of every seeded table; fails on invalid source data. */
export const buildSeedRows = (
    fingerprints: Fingerprints,
    sources: SeedSources = loadSeedSources()
): SeedRows => {
    const livret = livretRows(sources, fingerprints);
    const legacy = (Object.keys(LEGACY_BUNDLES) as LegacySource[]).flatMap(
        (source) => legacyQuestionRows(source, sources, fingerprints)
    );
    const questions = dedupeQuestions(livret.questions, legacy);
    checkUniqueIds(questions);
    return {
        categories: CANONICAL_CATEGORIES,
        subCategories: CANONICAL_SUB_CATEGORIES,
        chapters: sources.structure.chapters,
        sections: sources.structure.sections,
        sectionKeywords: livret.keywords,
        questions,
    };
};
