import * as React from "react";
import { TextProps } from "react-native";
import type { Question } from "../welcome/types";
import type { QuestionsData } from "./questionsData";
import type { Ionicons } from "@expo/vector-icons";

/** A valid Ionicons glyph name. */
export type IoniconName = keyof typeof Ionicons.glyphMap;

// Formatted text component props - extends TextProps for full type safety
export interface FormattedTextProps extends TextProps {
    readonly children: React.ReactNode;
    /** Size relative to the user's text size; 1 is body text. */
    readonly scale?: number;
}

// Text formatting settings
export type LineSpacing = "compact" | "normal" | "large";

export interface TextFormattingSettings {
    readonly fontSize: number;
    readonly lineSpacing: LineSpacing;
}

export type SpeechEngine = "cloud" | "device";

export interface SpeechSettings {
    readonly speechEngine: SpeechEngine;
    readonly selectedVoiceId: string | null;
    readonly rate: number;
}
// Question card component props
export interface QuestionCardProps {
    readonly questionId: string;
    /** Position of the question in its chapter, as the list shows it. */
    readonly number: number;
    readonly question: string;
    readonly explanation: string;
    readonly alwaysExpanded?: boolean;
}

// Question slide view props
export interface QuestionSlideViewProps {
    readonly questions: readonly Question[];
    readonly initialIndex?: number;
    readonly focusQuestionId?: string | number | null;
}
// Data context type (provides questions data, not language switching)
export interface DataContextType {
    readonly questionsData: QuestionsData;
    readonly isDataLoading: boolean;
    readonly dataLoadingError: string | null;
}

// Data provider props
export interface DataProviderProps {
    readonly children: React.ReactNode;
}

// Settings item props
export interface SettingItemProps {
    readonly title: string;
    readonly subtitle?: string;
    readonly onPress: () => void;
}
