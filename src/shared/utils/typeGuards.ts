import type { FrenchCategory } from "../../types/questionsData";

/**
 * Type guard for FrenchCategory (required fields).
 */
export const isFrenchCategory = (
    category: unknown
): category is FrenchCategory => {
    if (!category || typeof category !== "object") return false;
    const cat = category as Record<string, unknown>;
    return (
        typeof cat.id === "string" &&
        typeof cat.title === "string" &&
        typeof cat.icon === "string" &&
        typeof cat.description === "string" &&
        Array.isArray(cat.questions)
    );
};
