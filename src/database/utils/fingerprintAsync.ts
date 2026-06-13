/**
 * Async SHA-256 fingerprint wrapper (uses expo-crypto).
 *
 * Kept in a separate file from fingerprint.ts so that the pure normalisation
 * and sync hash functions remain Jest-importable without native module mocks.
 *
 * Use this in the production seeder (seedQuestions.ts).
 * Use computeFingerprintSync from fingerprint.ts in tests.
 */

import * as Crypto from "expo-crypto";
import { normalizeQuestionText } from "./fingerprint";

/**
 * Computes a SHA-256 hex fingerprint for the given question text.
 * Async because expo-crypto's digest is async on native.
 */
export const computeFingerprint = async (
    questionText: string
): Promise<string> => {
    const normalized = normalizeQuestionText(questionText);
    return Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        normalized
    );
};
