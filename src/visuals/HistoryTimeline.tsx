import React from "react";
import { FigureBlockList, FigureRoot, type BlockItem } from "./FigureBlock";
import type { FigureProps } from "./types";

/** The regimes of French history, from the Middle Ages to now. Every line comes from the livret answers. */
const PERIODS: readonly BlockItem[] = [
    {
        id: "movenage",
        title: "476-1492 : Moyen-Âge",
        lines: [
            "Clovis (466-511) unifie plusieurs royaumes francs et adopte la religion chrétienne",
            "guerre de Cent Ans : un conflit entre la France et l'Angleterre",
            "Jeanne d'Arc (1412-1431) conduit les troupes françaises à la libération d'une partie du territoire",
        ],
    },
    {
        id: "ancienRegime",
        title: "1492-1789 : Ancien Régime",
        lines: [
            "monarchie absolue : le roi concentre tous les pouvoirs",
            "les rois sont couronnés à la cathédrale de Reims",
            "1598 : édit de Nantes du roi Henri IV, fin des guerres de religion entre catholiques et protestants",
            "Louis XIV, le Roi-Soleil (1643-1715), fait construire le château de Versailles",
            "Molière, auteur de comédies, vit sous le règne de Louis XIV",
            "philosophes des Lumières : Rousseau, Voltaire, Diderot, Montesquieu, Condorcet, d'Alembert",
        ],
    },
    {
        id: "revolution",
        title: "1789-1792 : Révolution française",
        lines: [
            "14 juillet 1789 : les Parisiens s'emparent de la Bastille, début de la Révolution",
            "1789 : Déclaration des droits de l'homme et du citoyen",
            "1791 : monarchie constitutionnelle, les pouvoirs de Louis XVI sont limités",
            "10 août 1792 : Louis XVI est renversé",
        ],
    },
    {
        id: "premiereRepublique",
        title: "1792-1804 : Première République",
        lines: [
            "1792 : début, à la fin de la monarchie constitutionnelle",
            "la Terreur, avec Maximilien Robespierre",
            "1793 : Louis XVI est guillotiné sur la place de la Concorde",
            "1799 : Napoléon Bonaparte prend le pouvoir",
            "1804 : il met fin à la Ière République",
        ],
    },
    {
        id: "premierEmpire",
        title: "1804-1814 : Premier Empire",
        lines: [
            "1804 : Napoléon devient empereur, il gouverne environ 15 ans",
            "Code civil, Banque de France, préfets",
            "1802 : il rétablit l'esclavage ; 1815 : il abolit la traite des Noirs",
            "1815 : il abdique après la bataille de Waterloo",
        ],
    },
    {
        id: "restauration",
        title: "1814-1830 : Restauration",
        lines: [
            "retour de la monarchie avec Louis XVIII, qui conserve la Charte constitutionnelle",
            "1824 : Charles X succède à Louis XVIII",
            "1830 : fin, la population se révolte à Paris",
        ],
    },
    {
        id: "monarchieJuillet",
        title: "1830-1848 : Monarchie de Juillet",
        lines: [
            "roi Louis-Philippe, une monarchie plus libérale",
            "le pouvoir s'appuie surtout sur la bourgeoisie, le droit de vote reste limité aux plus riches",
            "1848 : une révolution y met fin",
        ],
    },
    {
        id: "deuxiemeRepublique",
        title: "1848-1852 : Deuxième République",
        lines: [
            "1848 : abolition de l'esclavage, décret rédigé par Victor Schoelcher",
        ],
    },
    {
        id: "secondEmpire",
        title: "1852-1870 : Second Empire",
        lines: [
            "décembre 1851 : coup d'État de Louis-Napoléon Bonaparte, neveu de Napoléon 1er",
            "1852 : il devient empereur sous le nom de Napoléon III",
            "1870 : fin, après la défaite contre la Prusse",
        ],
    },
    {
        id: "troisiemeRepublique",
        title: "1870-1940 : Troisième République",
        lines: [
            "elle installe le régime républicain dans la durée",
            "1881 : école publique gratuite ; 1882 : école laïque et obligatoire (Jules Ferry)",
            "lois de 1881 (presse), 1884 (syndicats), 1901 (associations) et 1905 (séparation des Églises et de l'État)",
            "1914-1918 : Première Guerre mondiale, de juillet 1914 à l'armistice du 11 novembre 1918",
            "10 millions de morts, dont 1,45 million pour la France",
            "28 juin 1919 : traité de Versailles",
        ],
    },
    {
        id: "vichy",
        title: "1940-1944 : régime de Vichy",
        lines: [
            "régime autoritaire du maréchal Pétain, qui collabore avec l'Allemagne nazie",
            "1939-1945 : Seconde Guerre mondiale ; 1940 : l'Allemagne envahit la France",
            "18 juin 1940 : appel de Charles de Gaulle, début de la Résistance",
            "6 juin 1944 : débarquement des Alliés en Normandie ; 25 août 1944 : Paris est libéré",
            "8 mai 1945 : l'Allemagne capitule",
            "plus de 50 millions de morts selon les historiens, dont une majorité de civils",
        ],
    },
    {
        id: "gouvernementProvisoire",
        title: "1944-1946 : Gouvernement provisoire de la République française",
        lines: [
            "Charles de Gaulle à la tête du gouvernement jusqu'au 20 janvier 1946",
        ],
    },
    {
        id: "quatriemeRepublique",
        title: "1946-1958 : Quatrième République",
        lines: [
            "pouvoir législatif important par rapport au pouvoir exécutif",
            "1958 : instabilité du gouvernement, crise liée à la guerre d'Algérie",
            "décolonisation : Indochine (1946-1954), Algérie (1954-1962)",
        ],
    },
    {
        id: "cinquiemeRepublique",
        title: "Depuis 1958 : Cinquième République",
        lines: [
            "1958 : Charles de Gaulle revient au pouvoir et devient le premier Président",
            "28 septembre 1958 : Constitution adoptée par référendum ; 4 octobre : promulguée",
            "un pouvoir exécutif fort, avec un président doté de pouvoirs importants",
            "mai 1968 : mouvement social, avancées sociales importantes",
            "1974 : majorité à 18 ans ; 1975 : loi Veil ; 1981 : abolition de la peine de mort ; 2013 : mariage pour tous",
        ],
    },
];

const HistoryTimeline: React.FC<FigureProps> = ({ focus, expand }) => (
    <FigureRoot focus={focus} expand={expand} idleDetails={false}>
        <FigureBlockList items={PERIODS} />
    </FigureRoot>
);

export default HistoryTimeline;
