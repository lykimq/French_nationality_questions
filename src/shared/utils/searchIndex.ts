import { normalizeForSearch } from "./stringUtils";

/**
 * Splits text into tokens (words) by whitespace/delimiters, filtering short tokens.
 * Performance: O(n) - efficient for typical search text lengths (< 1000 chars).
 */
export const tokenize = (text: string, minLength: number = 2): string[] => {
    if (!text) return [];
    const normalized = normalizeForSearch(text);
    return normalized
        .split(/[\s\-'"]+/)
        .filter((token) => token.length >= minLength);
};

export const getQuestionSearchKey = (
    contentSource: string,
    categoryId: string,
    questionId: string | number
): string =>
    `${contentSource}:${categoryId}:${String(questionId)}`;

// Build a reusable token index for questions to avoid repeated string work
export const buildQuestionTokens = (
    questions: Array<{
        questionKey: string;
        question: string;
        explanation?: string | null;
        categoryTitle?: string;
        sectionTitle?: string;
        keywords?: string;
    }>,
    minLength: number = 2
): Map<string, string[]> => {
    const map = new Map<string, string[]>();
    questions.forEach((q) => {
        const tokens = tokenize(
            [
                q.question,
                q.explanation,
                q.categoryTitle,
                q.sectionTitle,
                q.keywords,
            ]
                .filter(Boolean)
                .join(" "),
            minLength
        );
        map.set(q.questionKey, tokens);
    });
    return map;
};

const tokenMatches = (
    queryToken: string,
    targetToken: string
): { matched: boolean; score: number } => {
    if (!queryToken || !targetToken) return { matched: false, score: 0 };

    // Exact match - highest score
    if (targetToken === queryToken) {
        return { matched: true, score: 10 };
    }

    // Prefix match - high score (e.g., "franc" matches "francais")
    if (targetToken.startsWith(queryToken)) {
        return { matched: true, score: 8 };
    }

    // Contains match - medium score (e.g., "repub" matches "republicain")
    if (targetToken.includes(queryToken)) {
        return { matched: true, score: 5 };
    }

    // Reverse: query is prefix of target (e.g., "francais" matches "franc")
    if (queryToken.startsWith(targetToken)) {
        return { matched: true, score: 6 };
    }

    // Reverse: query contains target (e.g., "republicain" matches "repub")
    if (queryToken.includes(targetToken)) {
        return { matched: true, score: 4 };
    }

    return { matched: false, score: 0 };
};

/**
 * Scores token matches between query and target with relevance weighting.
 * Complexity: O(n*m) where n=query tokens, m=target tokens.
 * Suitable for typical search queries (< 100 tokens total). For larger datasets, consider optimization.
 */
export const scoreTokens = (
    queryTokens: string[],
    targetTokens: string[]
): number => {
    if (!queryTokens.length || !targetTokens.length) return 0;

    let totalScore = 0;
    const matchedTargets = new Set<string>();

    queryTokens.forEach((queryToken) => {
        let bestMatch = { matched: false, score: 0 };
        let bestTarget = "";

        targetTokens.forEach((targetToken) => {
            if (!matchedTargets.has(targetToken)) {
                const match = tokenMatches(queryToken, targetToken);
                if (match.matched && match.score > bestMatch.score) {
                    bestMatch = match;
                    bestTarget = targetToken;
                }
            }
        });

        if (bestMatch.matched) {
            totalScore += bestMatch.score;
            matchedTargets.add(bestTarget);
        }
    });

    // Bonus for matching all query tokens
    if (matchedTargets.size === queryTokens.length && queryTokens.length > 1) {
        totalScore += 5;
    }

    return totalScore;
};

// Check if text contains query with better matching
export const textContainsQuery = (
    text: string,
    query: string
): { matched: boolean; score: number } => {
    if (!text || !query) return { matched: false, score: 0 };

    const normalizedText = normalizeForSearch(text);
    const normalizedQuery = normalizeForSearch(query);

    // Exact phrase match - highest score
    if (normalizedText === normalizedQuery) {
        return { matched: true, score: 1000 };
    }

    // Phrase contains query - high score
    if (normalizedText.includes(normalizedQuery)) {
        const position = normalizedText.indexOf(normalizedQuery);
        const positionScore = position === 0 ? 200 : 80;
        return { matched: true, score: positionScore };
    }

    // Check if all query tokens are present
    const queryTokens = tokenize(normalizedQuery);
    const textTokens = tokenize(normalizedText);
    const tokenScore = scoreTokens(queryTokens, textTokens);

    if (tokenScore > 0) {
        return { matched: true, score: tokenScore };
    }

    return { matched: false, score: 0 };
};
