import React from "react";
import FigureBlock, { FigureLine, FigureRoot } from "./FigureBlock";
import { EuropeanFlag } from "./flags";
import type { FigureProps } from "./types";

/** The European flag. The line comes from the livret answer. */
const EuFlagFigure: React.FC<FigureProps> = ({ focus, expand }) => (
    <FigureRoot focus={focus} expand={expand}>
        <FigureBlock
            id="euFlag"
            title="Drapeau européen : 12 étoiles"
            lines={
                <>
                    <EuropeanFlag />
                    <FigureLine>
                        il symbolise l'unité et l'harmonie entre les Européens
                    </FigureLine>
                </>
            }
        />
    </FigureRoot>
);

export default EuFlagFigure;
