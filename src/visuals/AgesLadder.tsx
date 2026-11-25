import React from "react";
import { FigureBlockList, FigureRoot, type BlockItem } from "./FigureBlock";
import type { FigureProps } from "./types";

/** Ages that matter, from school to the vote. Every line comes from the livret answers. */
const AGES: readonly BlockItem[] = [
    {
        id: "schoolStart",
        title: "Dès 3 ans : école maternelle",
        lines: [
            "la scolarité est obligatoire de 3 à 16 ans",
            "les parents scolarisent leur enfant à la rentrée de l'année civile où il atteint ses 3 ans",
        ],
    },
    {
        id: "elementary",
        title: "6 à 11 ans : école élémentaire, du CP au CM2",
        lines: ["l'école primaire regroupe la maternelle et l'élémentaire"],
    },
    {
        id: "middleSchool",
        title: "Collège : quatre années",
    },
    {
        id: "highSchool",
        title: "Lycée : trois ans, seconde, première, terminale",
        lines: ["lycée général, technologique ou professionnel"],
    },
    {
        id: "digital",
        title: "15 ans : majorité numérique",
        lines: [
            "instaurée par la loi du 7 juillet 2023, pour lutter contre les délits en ligne comme le cyber-harcèlement",
            "avant cet âge, un enfant ne peut plus s'inscrire seul sur les réseaux sociaux",
        ],
    },
    {
        id: "census",
        title: "16 ans : recensement à la mairie",
        lines: [
            "pour participer à la Journée Défense et Citoyenneté",
            "fin de la scolarité obligatoire",
            "le service militaire n'est plus obligatoire depuis 1997",
        ],
    },
    {
        id: "adulthood",
        title: "18 ans : majorité civile",
        lines: [
            "voter et se présenter aux élections, avec ses droits civils et politiques",
        ],
    },
    {
        id: "volunteerService",
        title: "18 à 25 ans : service militaire volontaire, 8 mois",
        lines: [
            "mis en place depuis le 1er janvier 2026",
            "pour les jeunes, français ou étrangers, exclus du marché de l'emploi",
            "il apporte une formation et affirme les valeurs de la République",
        ],
    },
    {
        id: "majority1974",
        title: "1974 : la majorité est abaissée à 18 ans",
        lines: [
            "décision du président Valéry Giscard d'Estaing",
            "avant, un âge minimum de 21 ans était imposé pour exercer les droits civiques, comme le vote",
        ],
    },
];

const AgesLadder: React.FC<FigureProps> = ({ focus, expand }) => (
    <FigureRoot focus={focus} expand={expand}>
        <FigureBlockList items={AGES} />
    </FigureRoot>
);

export default AgesLadder;
