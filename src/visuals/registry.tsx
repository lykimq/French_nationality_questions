import type React from "react";
import InstitutionsDiagram from "./InstitutionsDiagram";
import TerritorialLevelsDiagram from "./TerritorialLevelsDiagram";
import { QUESTION_VISUALS, type FigureId } from "./figureData";
import type { FigureProps } from "./types";

interface Figure {
    readonly title: string;
    readonly Component: React.ComponentType<FigureProps>;
}

const FIGURES: Readonly<Record<FigureId, Figure>> = {
    institutions: {
        title: "Les institutions",
        Component: InstitutionsDiagram,
    },
    territorialLevels: {
        title: "Les niveaux territoriaux",
        Component: TerritorialLevelsDiagram,
    },
};

export interface QuestionFigure extends Figure {
    readonly focus: readonly string[];
}

/** The figure of a question with its highlighted parts, or null when it has none. */
export const getQuestionFigure = (
    questionId: string
): QuestionFigure | null => {
    const visual = QUESTION_VISUALS[questionId];
    if (!visual) return null;
    const figure = FIGURES[visual.figure];
    if (!figure) {
        throw new Error(
            `Question "${questionId}" uses the unknown figure "${visual.figure}"`
        );
    }
    return { ...figure, focus: visual.focus };
};
