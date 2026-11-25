import type { VisualEntity } from "../types";
// Base entity for question IDs (numeric or prefixed string like "livret_1")
export interface NumberEntity {
    readonly id: number | string;
}

// Core question structure - immutable and functional
export interface Question extends NumberEntity, VisualEntity {
    readonly question: string;
    readonly explanation?: string;
    /** Livret section the question was written from; unset for personal ones. */
    readonly sectionId?: string;
    readonly sectionTitle?: string;
}

// Home stack navigation parameters
export type HomeStackParamList = Readonly<{
    Home: undefined;
    Group: {
        readonly groupId: string;
    };
    GroupQuestions: {
        readonly groupId: string;
        readonly initialIndex?: number;
        readonly questionId: string | number;
    };
    QuestionSearch: undefined;
}>;
