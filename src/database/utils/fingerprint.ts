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
 * NOTE: computeFingerprint (async SHA-256) lives in fingerprintAsync.ts
 * so that this file remains importable in Jest without expo-crypto mocks.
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
 * Synchronous fallback fingerprint using a fast djb2-style hash.
 * Safe to use in tests and in synchronous seeding contexts.
 * Prefer the async SHA-256 version (fingerprintAsync.ts) in production seeding.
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
