import { extractNumericId } from "./idUtils";

/**
 * Sorts questions by their numeric ID in ascending order.
 * Handles both string IDs (e.g., "formation_1", "livret_1") and numeric IDs.
 *
 * @param questions - Array of questions to sort
 * @returns New sorted array (does not mutate original)
 *
 * @example
 * const sorted = sortQuestionsById(questions);
 */
export const sortQuestionsById = <T extends { id: number | string }>(
    questions: readonly T[]
): T[] => {
    return [...questions].sort((a, b) => {
        const aNum =
            typeof a.id === "number" ? a.id : (extractNumericId(a.id) ?? 0);
        const bNum =
            typeof b.id === "number" ? b.id : (extractNumericId(b.id) ?? 0);
        return aNum - bNum;
    });
};

export const findQuestionIndexById = <T extends { id: number | string }>(
    questions: readonly T[],
    questionId: string | number | null | undefined
): number => {
    if (questionId == null || questionId === "") {
        return -1;
    }
    return sortQuestionsById(questions).findIndex(
        (q) => String(q.id) === String(questionId)
    );
};

export const resolveQuestionIndex = <T extends { id: number | string }>(
    questions: readonly T[],
    options: {
        questionId?: string | number | null;
        initialIndex?: number;
    } = {}
): number => {
    const { questionId, initialIndex = 0 } = options;

    if (questions.length === 0) {
        return 0;
    }

    if (questionId != null && questionId !== "") {
        const indexFromId = findQuestionIndexById(questions, questionId);
        if (indexFromId >= 0) {
            return indexFromId;
        }
    }

    return Math.max(0, Math.min(initialIndex, questions.length - 1));
};

export const formatExplanation = (text: string): string => {
    if (!text) return "";

    let formatted = text;

    // Don't add newlines after periods in numbered lists (like "1. ", "2. ")
    // Replace periods that are NOT part of numbered lists
    formatted = formatted.replace(/\. /g, (match, offset, string) => {
        // Check if this period is part of a numbered list (preceded by a digit)
        const before = string.substring(Math.max(0, offset - 3), offset);
        if (/\d$/.test(before)) {
            // This is part of a numbered list, don't add newline
            return match;
        }
        // Regular period, add newline
        return ". \n\n";
    });

    // Add newlines after exclamation and question marks (combined for efficiency)
    formatted = formatted.replace(/([!?]) /g, "$1 \n\n");

    // Format bracketed content
    formatted = formatted.replace(/\[(.*?)\]/g, "\n→ $1 ←\n");

    // Clean up multiple newlines and numbered list formatting in one pass
    formatted = formatted
        .replace(/(\d+\.\s)\n\n+/g, "$1")
        .replace(/\n\n+/g, "\n\n");

    return formatted.trim();
};
