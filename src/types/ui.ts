import * as React from "react";
import { TextProps } from "react-native";
import type { Question } from "../welcome/types";
import type { QuestionsData } from "./questionsData";
// Base props for components with title and description
export interface TitleProps {
    readonly title: string;
    readonly description?: string;
}

// Base props for interactive components
export interface InteractiveProps {
    readonly onPress?: () => void;
    readonly disabled?: boolean;
    readonly loading?: boolean;
}

// Base props for visual components
export interface VisualProps {
    readonly icon?: string;
    readonly color?: string;
}
// Generic value component props - functional approach
export interface ValueComponentProps<T = string> {
    readonly value: T;
    readonly onValueChange: (value: T) => void;
    readonly disabled?: boolean;
}

// Settings component props - extends value component
export interface SettingsComponentProps<T = string>
    extends ValueComponentProps<T>, TitleProps {}

// Extended settings component with additional props
export type ExtendedSettingsComponent<
    T = string,
    P extends object = {},
> = SettingsComponentProps<T> & Readonly<P>;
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
    readonly id: number | string;
    readonly question: string;
    readonly explanation: string;
    readonly alwaysExpanded?: boolean;
}

// Question group card component props
export interface GroupCardProps
    extends TitleProps, InteractiveProps, VisualProps {
    readonly count: number;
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
