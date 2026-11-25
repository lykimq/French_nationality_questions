/**
 * Content fingerprinting for deduplication.
 *
 * Two questions are considered the same knowledge item if their
 * normalised question text hashes to the same SHA-256 digest.
 *
 * Normalisation rules (order matters):
 *  1. Lower-case
 *  2. Collapse all whitespace (including newlines) to a single space
 *  3. Remove leading/trailing whitespace
 *  4. Remove common punctuation that varies across sources (·, —, «, »)
 *
 * This intentionally avoids normalising accented characters so that
 * genuinely different French words are not conflated.
 *
 * The seed hashes with SHA-256 through fingerprintQuestions in seed/plan.ts.
 */

/**
 * Returns the normalised form of a question string used for fingerprinting.
 * Exported so tests can verify normalisation in isolation.
 */
export const normalizeQuestionText = (question: string): string => {
    return question
        .toLowerCase()
        .replace(/[·—«»“”‘’"']/g, "") // strip typographic punctuation (both smart and straight quotes/apostrophes)
        .replace(/[?!.:,;]/g, "")   // strip sentence punctuation
        .replace(/\s+/g, " ")        // collapse whitespace
        .trim();
};

/**
 * Fast djb2-style fingerprint, used only by tests; the seed uses SHA-256
 * through fingerprintQuestions in seed/plan.ts.
 */
export const computeFingerprintSync = (questionText: string): string => {
    const normalized = normalizeQuestionText(questionText);
    let hash = 5381;
    for (let i = 0; i < normalized.length; i++) {
        hash = (hash * 33) ^ normalized.charCodeAt(i);
    }
    // Convert to unsigned 32-bit, then hex string, prefixed with "sync-"
    // to make it visually distinct from SHA-256 hashes in debug output.
    return "sync-" + (hash >>> 0).toString(16).padStart(8, "0");
};
