import type React from "react";
import AgesLadder from "./AgesLadder";
import EuFlagFigure from "./EuFlagFigure";
import EuropeTimeline from "./EuropeTimeline";
import FranceGeography from "./FranceGeography";
import EuropeMap from "./EuropeMap";
import FranceMap from "./FranceMap";
import OverseasMap from "./OverseasMap";
import HistoryTimeline from "./HistoryTimeline";
import InstitutionsDiagram from "./InstitutionsDiagram";
import SymbolsFigure from "./SymbolsFigure";
import TerritorialLevelsDiagram from "./TerritorialLevelsDiagram";
import { QUESTION_VISUALS, type FigureId } from "./figureData";
import type { FigureProps } from "./types";

interface Figure {
    readonly title: string;
    readonly Component: React.ComponentType<FigureProps>;
}

export const FIGURES: Readonly<Record<FigureId, Figure>> = {
    institutions: {
        title: "Les institutions",
        Component: InstitutionsDiagram,
    },
    territorialLevels: {
        title: "Les niveaux territoriaux",
        Component: TerritorialLevelsDiagram,
    },
    historyTimeline: {
        title: "La frise de l'histoire de France",
        Component: HistoryTimeline,
    },
    agesLadder: {
        title: "Les âges à connaître",
        Component: AgesLadder,
    },
    symbols: {
        title: "Les symboles de la République",
        Component: SymbolsFigure,
    },
    euFlag: {
        title: "Le drapeau européen",
        Component: EuFlagFigure,
    },
    overseasMap: {
        title: "Les territoires d'outre-mer",
        Component: OverseasMap,
    },
    europeMap: {
        title: "L'Europe",
        Component: EuropeMap,
    },
    franceMap: {
        title: "La carte de la France",
        Component: FranceMap,
    },
    europeTimeline: {
        title: "Les étapes de la construction européenne",
        Component: EuropeTimeline,
    },
    franceGeography: {
        title: "La géographie de la France",
        Component: FranceGeography,
    },
};

export interface QuestionFigure extends Figure {
    readonly focus: readonly string[];
    readonly expand: boolean;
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
    return { ...figure, focus: visual.focus, expand: visual.expand ?? true };
};
