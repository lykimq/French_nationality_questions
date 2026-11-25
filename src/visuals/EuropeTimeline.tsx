import React from "react";
import { FigureBlockList, FigureRoot, type BlockItem } from "./FigureBlock";
import type { FigureProps } from "./types";

/** The steps of the European construction. Every line comes from the livret answers. */
const STEPS: readonly BlockItem[] = [
    {
        id: "ceca",
        title: "1951 : Communauté européenne du charbon et de l'acier",
        lines: ["elle précède la Communauté économique européenne"],
    },
    {
        id: "cee",
        title: "1957 : traité de Rome, Communauté économique européenne",
        lines: [
            "six pays fondateurs : la France, l'Allemagne, l'Italie, la Belgique, les Pays-Bas et le Luxembourg",
            "objectif : créer une union solide entre les peuples européens et promouvoir la paix en Europe à l'issue de la Seconde guerre mondiale",
        ],
    },
    {
        id: "enlargement1973",
        title: "1973 : entrée du Royaume-Uni dans l'Union européenne",
        lines: ["avec l'Irlande et le Danemark"],
    },
    {
        id: "maastricht",
        title: "1992 : traité de Maastricht, création de l'Union européenne",
        lines: ["il renforce la coopération des États membres"],
    },
    {
        id: "charter",
        title: "2000 : Charte des droits fondamentaux de l'Union européenne",
        lines: [
            "elle garantit les droits des personnes dans l'Union européenne",
        ],
    },
    {
        id: "brexit",
        title: "2020 : sortie du Royaume-Uni de l'Union européenne (Brexit)",
    },
    {
        id: "members",
        title: "Aujourd'hui : 27 États membres",
        lines: ["ils partagent des principes démocratiques"],
    },
];

const EuropeTimeline: React.FC<FigureProps> = ({ focus, expand }) => (
    <FigureRoot focus={focus} expand={expand} idleDetails={false}>
        <FigureBlockList items={STEPS} />
    </FigureRoot>
);

export default EuropeTimeline;
